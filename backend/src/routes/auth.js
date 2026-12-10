const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { rateLimit } = require('express-rate-limit')
const pool = require('../db')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()

const cookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
}

// Register limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many attempts. Try again later.' },
})

// Login limiter: only FAILED attempts count, successful logins do not
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many failed sign-in attempts. Please try again in 15 minutes.',
  },
})

// Admin login limiter: stricter and a longer lockout
const adminLoginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many failed sign-in attempts. Please try again in 30 minutes.',
  },
})

// Pick the right limiter depending on the login type
function loginRateLimit(req, res, next) {
  const chosen =
    req.body?.account_type === 'admin' ? adminLoginLimiter : loginLimiter
  return chosen(req, res, next)
}

router.post('/register', limiter, async (req, res, next) => {
  const {
    full_name,
    email,
    password,
    account_type,
    year_level,
    section,
    teacher_code,
  } = req.body || {}

  if (
    typeof full_name !== 'string' ||
    !full_name.trim() ||
    full_name.trim().length > 150 ||
    typeof email !== 'string' ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  ) {
    return res.status(400).json({
      message: 'Enter a valid name, email and password (8 characters minimum, 72 bytes maximum).',
    })
  }

  // Student o Teacher? (default: student)
  const isTeacher = account_type === 'teacher'
  let role = 'student'
  let year = null
  let sectionValue = null

  if (isTeacher) {
    // Teacher accounts need the secret code from backend/.env (TEACHER_ACCESS_CODE)
    const expected = process.env.TEACHER_ACCESS_CODE

    if (!expected || teacher_code !== expected) {
      return res.status(403).json({
        message: 'Invalid teacher access code.',
      })
    }

    role = 'teacher'
  } else {
    year = Number(year_level)

    // Section must look like "BSIT 3-1" and match the chosen year
    const sectionPattern = new RegExp(`^BSIT ${year}-[1-9]$`)

    if (
      !Number.isInteger(year) ||
      year < 1 ||
      year > 4 ||
      typeof section !== 'string' ||
      !sectionPattern.test(section)
    ) {
      return res.status(400).json({
        message: 'Choose a valid year level and section (example: BSIT 3-1).',
      })
    }

    sectionValue = section
  }

  try {
    const hash = await bcrypt.hash(password, 12)

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password, role, year_level, section)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, email, role, year_level, section, avatar_url, bio`,
      [full_name.trim(), email.trim().toLowerCase(), hash, role, year, sectionValue]
    )

    res.status(201).json({
      message: 'Registration successful.',
      user: result.rows[0],
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Email is already registered.',
      })
    }

    next(error)
  }
})

// A fake hash, so a wrong email takes as long as a wrong password
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

router.post('/login', loginRateLimit, async (req, res, next) => {
  const { email, password, account_type, year_level, section } = req.body || {}

  // The login page must say which kind of sign-in this is
  const allowedTypes = ['student', 'teacher', 'admin']

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password ||
    Buffer.byteLength(password) > 72 ||
    !allowedTypes.includes(account_type)
  ) {
    return res.status(400).json({
      message: 'Enter valid credentials.',
    })
  }

  try {
    const result = await pool.query(
      `SELECT id, full_name, email, password, role, status, year_level, section, avatar_url, bio
       FROM users WHERE email = $1`,
      [email.trim().toLowerCase()]
    )

    const user = result.rows[0]

    // Always check one password, even if the email does not exist
    const passwordOk = await bcrypt.compare(
      password,
      user ? user.password : DUMMY_HASH
    )

    if (!user || !passwordOk) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    // Admins sign in ONLY through admin mode, and only admins can use it.
    // Both failures give the same generic message, so nothing is revealed.
    const isAdminAccount = user.role === 'admin'
    const isAdminLogin = account_type === 'admin'

    if (isAdminAccount !== isAdminLogin) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }
    
    // Suspended accounts cannot sign in (only shown after a correct password)
    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'This account is suspended. Please contact your administrator.',
      })
    }

    if (account_type === 'teacher' && user.role !== 'teacher') {
      return res.status(403).json({
        message: 'This is not a teacher account. Choose BSIT Student instead.',
      })
    }

    if (account_type === 'student') {
      if (user.role !== 'student') {
        return res.status(403).json({
          message: 'This is not a student account. Choose Teacher instead.',
        })
      }

      if (user.year_level && Number(year_level) !== user.year_level) {
        return res.status(403).json({
          message: 'Year level does not match this account.',
        })
      }

      if (user.section && section !== user.section) {
        return res.status(403).json({
          message: 'Section does not match this account.',
        })
      }
    }

    // Admin sessions are short (2 hours). Everyone else: 1 day.
    const lifetimeSeconds = isAdminAccount ? 2 * 60 * 60 : 24 * 60 * 60

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: lifetimeSeconds }
    )

    res.cookie('token', token, {
      ...cookie,
      maxAge: lifetimeSeconds * 1000,
    })

    res.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        year_level: user.year_level,
        section: user.section,
        avatar_url: user.avatar_url,
        bio: user.bio,
      },
    })
  } catch (error) {
    next(error)
  }
})

router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user })
})

router.post('/logout', (req, res) => {
  res.clearCookie('token', cookie)
  res.json({ message: 'Logout successful.' })
})

module.exports = router
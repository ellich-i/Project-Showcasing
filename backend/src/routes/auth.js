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

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: {
    message: 'Too many attempts. Try again later.',
  },
})

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many failed sign-in attempts. Please try again in 15 minutes.',
  },
})

const adminLoginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many failed sign-in attempts. Please try again in 30 minutes.',
  },
})

function loginRateLimit(req, res, next) {
  const chosen =
    req.body?.account_type === 'admin'
      ? adminLoginLimiter
      : loginLimiter

  return chosen(req, res, next)
}

// REGISTER
router.post('/register', limiter, async (req, res, next) => {
  const {
    full_name,
    email,
    password,
    account_type,
    year_level,
    section,
    teacher_code,
    student_id,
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

  if (!['student', 'teacher'].includes(account_type)) {
    return res.status(400).json({
      message: 'Choose a valid account type.',
    })
  }

  const isTeacher = account_type === 'teacher'

  let role = 'student'
  let year = null
  let sectionValue = null
  let teacherCode = ''
  let studentId = null

  if (isTeacher) {
    teacherCode =
      typeof teacher_code === 'string'
        ? teacher_code.toUpperCase().replace(/[^A-Z0-9]/g, '')
        : ''

    if (teacherCode.length !== 8) {
      return res.status(403).json({
        message: 'Invalid or expired teacher access code.',
      })
    }

    role = 'teacher'
  } else {
    // STUDENT ID VALIDATION
    studentId =
      typeof student_id === 'string'
        ? student_id.trim().toUpperCase()
        : ''

    if (!/^[A-Z0-9-]{1,30}$/.test(studentId)) {
      return res.status(400).json({
        message: 'Enter a valid Student ID.',
      })
    }

    year = Number(year_level)

    const sectionPattern = new RegExp(
      `^BSIT ${year}-[1-9]$`
    )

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

  let claimedCodeId = null
  let createdUserId = null

  try {
    // Check duplicate email
    const existingEmail = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    )

    if (existingEmail.rows.length > 0) {
      return res.status(409).json({
        message: 'Email is already registered.',
      })
    }

    // Check duplicate Student ID
    if (!isTeacher) {
      const existingStudent = await pool.query(
        'SELECT id FROM users WHERE student_id = $1',
        [studentId]
      )

      if (existingStudent.rows.length > 0) {
        return res.status(409).json({
          message: 'Student ID is already registered.',
        })
      }
    }

    // Teacher access code
    if (isTeacher) {
      const claimed = await pool.query(
        `UPDATE teacher_codes
         SET used_at = NOW()
         WHERE code = $1
           AND used_at IS NULL
           AND expires_at > NOW()
         RETURNING id`,
        [teacherCode]
      )

      if (!claimed.rows.length) {
        return res.status(403).json({
          message: 'Invalid or expired teacher access code.',
        })
      }

      claimedCodeId = claimed.rows[0].id
    }

    const hash = await bcrypt.hash(password, 12)

    // Save registered account
    const result = await pool.query(
      `INSERT INTO users (
        full_name,
        email,
        password,
        role,
        year_level,
        section,
        student_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id,
        full_name,
        email,
        role,
        year_level,
        section,
        student_id,
        avatar_url,
        bio`,
      [
        full_name.trim(),
        email.trim().toLowerCase(),
        hash,
        role,
        year,
        sectionValue,
        studentId,
      ]
    )

    createdUserId = result.rows[0].id

    if (claimedCodeId) {
      await pool.query(
        'UPDATE teacher_codes SET used_by = $1 WHERE id = $2',
        [createdUserId, claimedCodeId]
      )
    }

    res.status(201).json({
      message: 'Registration successful.',
      user: result.rows[0],
    })
  } catch (error) {
    if (claimedCodeId && !createdUserId) {
      try {
        await pool.query(
          `UPDATE teacher_codes
           SET used_at = NULL, used_by = NULL
           WHERE id = $1`,
          [claimedCodeId]
        )
      } catch {
        // Preserve the original error
      }
    }

    if (error.code === '23505') {
      return res.status(409).json({
        message:
          error.constraint === 'users_student_id_unique'
            ? 'Student ID is already registered.'
            : 'Email is already registered.',
      })
    }

    next(error)
  }
})

// Prevent account enumeration through password timing
const DUMMY_HASH = bcrypt.hashSync(
  'not-a-real-password',
  12
)

// LOGIN
router.post('/login', loginRateLimit, async (req, res, next) => {
  const {
    email,
    password,
    account_type,
    year_level,
    section,
  } = req.body || {}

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
    const identifier = email.trim()

    // Students may use either email or Student ID.
    // Teachers and admins continue using email.
    const useStudentId =
      account_type === 'student' &&
      !identifier.includes('@')

    const result = await pool.query(
      `SELECT
        id,
        full_name,
        email,
        password,
        role,
        status,
        year_level,
        section,
        student_id,
        avatar_url,
        bio
       FROM users
       WHERE (
         $2 = false AND email = $1
       ) OR (
         $2 = true
         AND role = 'student'
         AND student_id = $3
       )`,
      [
        identifier.toLowerCase(),
        useStudentId,
        identifier.toUpperCase(),
      ]
    )

    const user = result.rows[0]

    const passwordOk = await bcrypt.compare(
      password,
      user ? user.password : DUMMY_HASH
    )

    if (!user || !passwordOk) {
      return res.status(401).json({
        message: 'Invalid credentials or password.',
      })
    }

    const isAdminAccount = user.role === 'admin'
    const isAdminLogin = account_type === 'admin'

    if (isAdminAccount !== isAdminLogin) {
      return res.status(401).json({
        message: 'Invalid credentials or password.',
      })
    }

    // Suspended account
    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'This account is suspended. Please contact your administrator.',
      })
    }

    // Teacher account validation
    if (
      account_type === 'teacher' &&
      user.role !== 'teacher'
    ) {
      return res.status(403).json({
        message: 'This is not a teacher account. Choose BSIT Student instead.',
      })
    }

    // Student account validation
    if (account_type === 'student') {
      if (user.role !== 'student') {
        return res.status(403).json({
          message: 'This is not a student account. Choose Teacher instead.',
        })
      }

      if (
        user.year_level &&
        Number(year_level) !== user.year_level
      ) {
        return res.status(403).json({
          message: 'Year level does not match this account.',
        })
      }

      if (
        user.section &&
        section !== user.section
      ) {
        return res.status(403).json({
          message: 'Section does not match this account.',
        })
      }
    }

    const lifetimeSeconds = isAdminAccount
      ? 2 * 60 * 60
      : 24 * 60 * 60

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: lifetimeSeconds,
      }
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
        student_id: user.student_id,
        avatar_url: user.avatar_url,
        bio: user.bio,
      },
    })
  } catch (error) {
    next(error)
  }
})

// CURRENT USER
router.get('/me', authenticate, (req, res) => {
  res.json({
    user: req.user,
  })
})

// LOGOUT
router.post('/logout', (req, res) => {
  res.clearCookie('token', cookie)

  res.json({
    message: 'Logout successful.',
  })
})

module.exports = router
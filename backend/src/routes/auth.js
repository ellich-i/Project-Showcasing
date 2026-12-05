
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { rateLimit } = require('express-rate-limit')
const pool = require('../db')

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
  message: { message: 'Too many attempts. Try again later.' },
})

router.post('/register', limiter, async (req, res, next) => {
  const { full_name, email, password } = req.body || {}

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

  try {
    const hash = await bcrypt.hash(password, 12)

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, role, avatar_url, bio`,
      [full_name.trim(), email.trim().toLowerCase(), hash]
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

router.post('/login', limiter, async (req, res, next) => {
  const { email, password } = req.body || {}

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password ||
    Buffer.byteLength(password) > 72
  ) {
    return res.status(400).json({
      message: 'Enter valid credentials.',
    })
  }

  try {
    const result = await pool.query(
      `SELECT id, full_name, email, password, role, avatar_url, bio
       FROM users WHERE email = $1`,
      [email.trim().toLowerCase()]
    )

    const user = result.rows[0]

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      })
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '1d' }
    )

    res.cookie('token', token, {
      ...cookie,
      maxAge: 86400000,
    })

    res.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        bio: user.bio,
      },
    })
  } catch (error) {
    next(error)
  }
})

router.get('/me', async (req, res, next) => {
  try {
    router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user })
})
    authenticate(req, res, async (error) => {
      if (error) return next(error)
      if (res.headersSent) return

      res.json({ user: req.user })
    })
  } catch (error) {
    next(error)
  }
})

router.post('/logout', (req, res) => {
  res.clearCookie('token', cookie)
  res.json({ message: 'Logout successful.' })
})

module.exports = router

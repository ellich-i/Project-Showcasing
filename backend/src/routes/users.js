
const express = require('express')
const bcrypt = require('bcryptjs')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const pool = require('../db')
const {
  authenticate,
  requireAdmin,
} = require('../middleware/authMiddleware')

const router = express.Router()

const uploadDirectory = path.join(__dirname, '../../uploads')
fs.mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDirectory),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    cb(null, `${crypto.randomUUID()}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, and WebP images are allowed.'))
    }

    cb(null, true)
  },
})

router.use(authenticate)

router.get('/profile', (req, res) => {
  res.json({ user: req.user })
})

router.put('/profile', async (req, res, next) => {
  const { full_name, bio } = req.body || {}

  if (
    typeof full_name !== 'string' ||
    !full_name.trim() ||
    full_name.trim().length > 150
  ) {
    return res.status(400).json({ message: 'Enter a valid full name.' })
  }

  if (bio !== undefined && (typeof bio !== 'string' || bio.length > 300)) {
    return res.status(400).json({ message: 'Bio must be 300 characters or fewer.' })
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, bio = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, full_name, email, role, avatar_url, bio`,
      [full_name.trim(), bio?.trim() || null, req.user.id]
    )

    res.json({ message: 'Profile updated.', user: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

router.put('/avatar', (req, res, next) => {
  upload.single('avatar')(req, res, async (error) => {
    if (error) {
      return res.status(400).json({ message: error.message })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Choose an image first.' })
    }

    try {
      const avatarUrl = `/uploads/${req.file.filename}`

      const result = await pool.query(
        `UPDATE users
         SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, full_name, email, role, avatar_url, bio`,
        [avatarUrl, req.user.id]
      )

      res.json({ message: 'Profile picture updated.', user: result.rows[0] })
    } catch (dbError) {
      fs.unlink(req.file.path, () => { })
      next(dbError)
    }
  })
})

router.put('/password', async (req, res, next) => {
  const { current_password, new_password } = req.body || {}

  if (
    typeof current_password !== 'string' ||
    typeof new_password !== 'string' ||
    new_password.length < 8 ||
    Buffer.byteLength(new_password) > 72
  ) {
    return res.status(400).json({
      message: 'New password must be at least 8 characters and no more than 72 bytes.',
    })
  }

  try {
    const result = await pool.query(
      'SELECT password FROM users WHERE id = $1',
      [req.user.id]
    )

    const valid = await bcrypt.compare(
      current_password,
      result.rows[0].password
    )

    if (!valid) {
      return res.status(400).json({
        message: 'Current password is incorrect.',
      })
    }

    const hash = await bcrypt.hash(new_password, 12)

    await pool.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [hash, req.user.id]
    )

    res.json({ message: 'Password changed successfully.' })
  } catch (error) {
    next(error)
  }
})

// Admin-only: view registered accounts.
router.get('/admin/users', requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, role, status, avatar_url, bio, created_at
       FROM users ORDER BY created_at DESC`
    )

    res.json({ users: result.rows })
  } catch (error) {
    next(error)
  }
})

// Admin: suspend or reactivate an account
router.patch('/admin/users/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const { status } = req.body || {}

    if (!Number.isInteger(id) || !['active', 'suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid request.' })
    }

    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot change your own account.' })
    }

    const found = await pool.query('SELECT role FROM users WHERE id = $1', [id])

    if (!found.rows.length) {
      return res.status(404).json({ message: 'User not found.' })
    }

    if (found.rows[0].role === 'admin') {
      return res.status(400).json({
        message: 'Administrator accounts cannot be suspended.',
      })
    }

    const result = await pool.query(
      `UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, full_name, email, role, status`,
      [status, id]
    )

    res.json({
      message: status === 'suspended' ? 'Account suspended.' : 'Account reactivated.',
      user: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// Admin: delete an account. Their projects are KEPT (the owner becomes empty).
router.delete('/admin/users/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid request.' })
    }

    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' })
    }

    const found = await pool.query(
      'SELECT role, avatar_url FROM users WHERE id = $1',
      [id]
    )

    if (!found.rows.length) {
      return res.status(404).json({ message: 'User not found.' })
    }

    if (found.rows[0].role === 'admin') {
      return res.status(400).json({
        message: 'Administrator accounts cannot be deleted.',
      })
    }

    // The database sets projects.user_id to empty, so the projects stay
    await pool.query('DELETE FROM users WHERE id = $1', [id])

    // Remove the profile picture file too
    const avatar = found.rows[0].avatar_url
    if (avatar) {
      fs.unlink(path.join(__dirname, '../..', avatar), () => {})
    }

    res.json({
      message: 'Account deleted. Their projects were kept as "Former member".',
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router

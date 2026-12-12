const express = require('express')
const bcrypt = require('bcryptjs')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const { rateLimit } = require('express-rate-limit')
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

// Get all active BSIT students
router.get('/students', async (req, res, next) => {
  try {
    const search = typeof req.query.q === 'string'
      ? req.query.q.trim()
      : ''

    const result = await pool.query(
      `SELECT
        u.id,
        u.full_name,
        u.avatar_url,
        u.bio,
        u.year_level,
        u.section,
        (
          SELECT COUNT(*)::int
          FROM projects p
          WHERE p.user_id = u.id
          AND p.status = 'approved'
        ) AS project_count,
        ARRAY(
          SELECT DISTINCT skill
          FROM projects p
          CROSS JOIN LATERAL unnest(p.technologies) AS t(skill)
          WHERE p.user_id = u.id
          AND p.status = 'approved'
          ORDER BY skill
        ) AS skills
      FROM users u
      WHERE u.role = 'student'
        AND u.status = 'active'
        AND u.full_name ILIKE $1
      ORDER BY u.full_name`,
      [`%${search}%`]
    )

    res.set('Cache-Control', 'no-store')
    res.json({ students: result.rows })
  } catch (error) {
    next(error)
  }
})

router.get('/profile', (req, res) => {
  res.json({ user: req.user })
})

router.get('/collaborators', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, role
       FROM users
       WHERE status = 'active' AND role IN ('student', 'teacher') AND id <> $1
       ORDER BY role, full_name`,
      [req.user.id]
    )

    res.set('Cache-Control', 'no-store')
    res.json({ users: result.rows })
  } catch (error) {
    next(error)
  }
})

router.put('/profile', async (req, res, next) => {
  const { full_name, bio } = req.body || {}

  if (
    typeof full_name !== 'string' ||
    !full_name.trim() ||
    full_name.trim().length > 150
  ) {
    return res.status(400).json({
      message: 'Enter a valid full name.'
    })
  }

  if (bio !== undefined && (typeof bio !== 'string' || bio.length > 300)) {
    return res.status(400).json({
      message: 'Bio must be 300 characters or fewer.'
    })
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, bio = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, full_name, email, role, avatar_url, bio`,
      [full_name.trim(), bio?.trim() || null, req.user.id]
    )

    res.json({
      message: 'Profile updated.',
      user: result.rows[0]
    })
  } catch (error) {
    next(error)
  }
})

router.put('/avatar', (req, res, next) => {
  upload.single('avatar')(req, res, async (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message
      })
    }

    if (!req.file) {
      return res.status(400).json({
        message: 'Choose an image first.'
      })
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

      res.json({
        message: 'Profile picture updated.',
        user: result.rows[0]
      })
    } catch (dbError) {
      fs.unlink(req.file.path, () => {})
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

    res.json({
      message: 'Password changed successfully.'
    })
  } catch (error) {
    next(error)
  }
})

// Limits password guessing on the two routes below
const accountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts. Try again later.' },
})

async function passwordMatches(userId, password) {
  if (typeof password !== 'string' || !password) return false
  const result = await pool.query('SELECT password FROM users WHERE id = $1', [userId])
  return bcrypt.compare(password, result.rows[0].password)
}

// Edit your own login details (email, and for students: ID, year and section)
router.put('/account', accountLimiter, async (req, res, next) => {
  const { email, student_id, year_level, section, current_password } = req.body || {}
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (cleanEmail.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address.' })
  }

  let studentId = req.user.student_id
  let year = req.user.year_level
  let sectionValue = req.user.section

  if (req.user.role === 'student') {
    studentId = typeof student_id === 'string' ? student_id.trim().toUpperCase() : ''
    year = Number(year_level)

    if (!/^[A-Z0-9-]{1,30}$/.test(studentId)) {
      return res.status(400).json({ message: 'Enter a valid Student ID.' })
    }

    if (
      ![1, 2, 3, 4].includes(year) ||
      typeof section !== 'string' ||
      !new RegExp(`^BSIT ${year}-[1-9]$`).test(section)
    ) {
      return res.status(400).json({
        message: 'Choose a valid year level and section (example: BSIT 3-1).',
      })
    }

    sectionValue = section
  }

  try {
    if (!(await passwordMatches(req.user.id, current_password))) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }

    const result = await pool.query(
      `UPDATE users
       SET email = $1, student_id = $2, year_level = $3, section = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING id, full_name, email, role, avatar_url, bio,
                 year_level, section, student_id`,
      [cleanEmail, studentId, year, sectionValue, req.user.id]
    )

    res.json({ message: 'Account details updated.', user: result.rows[0] })
  } catch (error) {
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

// Delete your own account
router.delete('/account', accountLimiter, async (req, res, next) => {
  try {
    if (!(await passwordMatches(req.user.id, req.body?.current_password))) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }

    // The last active administrator cannot be deleted
    const result = await pool.query(
      `DELETE FROM users
       WHERE id = $1
         AND (role <> 'admin' OR EXISTS (
           SELECT 1 FROM users
           WHERE role = 'admin' AND status = 'active' AND id <> $1
         ))
       RETURNING avatar_url`,
      [req.user.id]
    )

    if (!result.rows.length) {
      return res.status(400).json({
        message: 'You are the only administrator. Make another admin first.',
      })
    }

    const avatar = result.rows[0].avatar_url
    if (avatar) {
      fs.unlink(path.join(__dirname, '../..', avatar), () => {})
    }

    res.clearCookie('token', { path: '/' })
    res.json({ message: 'Your account was deleted.' })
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
      return res.status(400).json({
        message: 'Invalid request.'
      })
    }

    if (id === req.user.id) {
      return res.status(400).json({
        message: 'You cannot change your own account.'
      })
    }

    const found = await pool.query(
      'SELECT role FROM users WHERE id = $1',
      [id]
    )

    if (!found.rows.length) {
      return res.status(404).json({
        message: 'User not found.'
      })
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
      message: status === 'suspended'
        ? 'Account suspended.'
        : 'Account reactivated.',
      user: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// Admin: delete an account.
// Their projects are kept as Former member.
router.delete('/admin/users/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'Invalid request.'
      })
    }

    if (id === req.user.id) {
      return res.status(400).json({
        message: 'You cannot delete your own account.'
      })
    }

    const found = await pool.query(
      'SELECT role, avatar_url FROM users WHERE id = $1',
      [id]
    )

    if (!found.rows.length) {
      return res.status(404).json({
        message: 'User not found.'
      })
    }

    if (found.rows[0].role === 'admin') {
      return res.status(400).json({
        message: 'Administrator accounts cannot be deleted.',
      })
    }

    // The database sets projects.user_id to empty,
    // so the projects stay.
    await pool.query(
      'DELETE FROM users WHERE id = $1',
      [id]
    )

    // Remove the profile picture file too.
    const avatar = found.rows[0].avatar_url

    if (avatar) {
      fs.unlink(path.join(__dirname, '../..', avatar), () => { })
    }

    res.json({
      message: 'Account deleted. Their projects were kept as "Former member".',
    })
  } catch (error) {
    next(error)
  }
})

// Generate a random temporary password.
function makeTemporaryPassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'

  return Array.from(
    { length: 12 },
    () => alphabet[crypto.randomInt(alphabet.length)]
  ).join('')
}

// Admin: make a teacher an administrator,
// or an administrator a teacher.
router.patch('/admin/users/:id/role', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const { role } = req.body || {}

    if (!Number.isInteger(id) || !['teacher', 'admin'].includes(role)) {
      return res.status(400).json({
        message: 'Invalid request.'
      })
    }

    if (id === req.user.id) {
      return res.status(400).json({
        message: 'You cannot change your own role.'
      })
    }

    const found = await pool.query(
      'SELECT role, status FROM users WHERE id = $1',
      [id]
    )

    if (!found.rows.length) {
      return res.status(404).json({
        message: 'User not found.'
      })
    }

    const current = found.rows[0]

    if (current.role === 'student') {
      return res.status(400).json({
        message: 'Only teachers can be made administrators.',
      })
    }

    if (role === 'admin' && current.status !== 'active') {
      return res.status(400).json({
        message: 'Reactivate this account before making it an administrator.',
      })
    }

    const result = await pool.query(
      `UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, full_name, email, role, status`,
      [role, id]
    )

    res.json({
      message:
        role === 'admin'
          ? 'Account is now an administrator.'
          : 'Account is now a teacher.',
      user: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// Admin: create a temporary password
// for a student or teacher.
router.post('/admin/users/:id/reset-password', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'Invalid request.'
      })
    }

    if (id === req.user.id) {
      return res.status(400).json({
        message: 'Use Settings to change your own password.',
      })
    }

    const found = await pool.query(
      'SELECT role FROM users WHERE id = $1',
      [id]
    )

    if (!found.rows.length) {
      return res.status(404).json({
        message: 'User not found.'
      })
    }

    if (found.rows[0].role === 'admin') {
      return res.status(400).json({
        message: 'Administrator passwords cannot be reset here.',
      })
    }

    const temporaryPassword = makeTemporaryPassword()
    const hash = await bcrypt.hash(temporaryPassword, 12)

    await pool.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [hash, id]
    )

    res.set('Cache-Control', 'no-store')

    res.json({
      message: 'Temporary password created. Share it with the user privately.',
      temporary_password: temporaryPassword,
    })
  } catch (error) {
    next(error)
  }
})

// Generate a random teacher access code.
function makeTeacherCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

  return Array.from(
    { length: 8 },
    () => alphabet[crypto.randomInt(alphabet.length)]
  ).join('')
}

// Admin: list all teacher codes
// (active, used, expired).
router.get('/admin/teacher-codes', requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.code, c.label, c.created_at, c.expires_at, c.used_at,
              u.full_name AS used_by_name,
              CASE
                WHEN c.used_at IS NOT NULL THEN 'used'
                WHEN c.expires_at < NOW() THEN 'expired'
                ELSE 'active'
              END AS state
       FROM teacher_codes c
       LEFT JOIN users u ON u.id = c.used_by
       ORDER BY c.created_at DESC`
    )

    res.set('Cache-Control', 'no-store')
    res.json({ codes: result.rows })
  } catch (error) {
    next(error)
  }
})

// Admin: create a code for one teacher.
// Valid for 7 days and works once.
router.post('/admin/teacher-codes', requireAdmin, async (req, res, next) => {
  try {
    const label = typeof req.body?.label === 'string'
      ? req.body.label.trim()
      : ''

    if (!label || label.length > 100) {
      return res.status(400).json({
        message: 'Enter who this code is for (up to 100 characters).',
      })
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const result = await pool.query(
          `INSERT INTO teacher_codes (code, label, created_by, expires_at)
           VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')
           RETURNING id, code, label, created_at, expires_at`,
          [makeTeacherCode(), label, req.user.id]
        )

        return res.status(201).json({
          message: 'Teacher code created.',
          code: result.rows[0],
        })
      } catch (error) {
        // If the generated code already exists,
        // generate another one.
        if (error.code !== '23505') throw error
      }
    }

    res.status(500).json({
      message: 'Could not create a code. Please try again.'
    })
  } catch (error) {
    next(error)
  }
})

// Admin: revoke a code that has not been used yet.
router.delete('/admin/teacher-codes/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'Invalid request.'
      })
    }

    const result = await pool.query(
      'DELETE FROM teacher_codes WHERE id = $1 AND used_at IS NULL RETURNING id',
      [id]
    )

    if (!result.rows.length) {
      return res.status(404).json({
        message: 'Code not found, or it was already used.',
      })
    }

    res.json({
      message: 'Code revoked.'
    })
  } catch (error) {
    next(error)
  }
})

// Get individual student profile and approved projects
router.get('/students/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)

    if (
      !Number.isInteger(id) ||
      id < 1 ||
      id > 2147483647
    ) {
      return res.status(400).json({
        message: 'Invalid student ID.',
      })
    }

    // Get student information
    const studentResult = await pool.query(
      `SELECT
        u.id,
        u.full_name,
        u.avatar_url,
        u.bio,
        u.year_level,
        u.section,
        (
          SELECT COUNT(*)::int
          FROM projects p
          WHERE p.user_id = u.id
          AND p.status = 'approved'
        ) AS project_count,
        ARRAY(
          SELECT DISTINCT skill
          FROM projects p
          CROSS JOIN LATERAL
            unnest(p.technologies) AS t(skill)
          WHERE p.user_id = u.id
          AND p.status = 'approved'
          ORDER BY skill
        ) AS skills
      FROM users u
      WHERE u.id = $1
        AND u.role = 'student'
        AND u.status = 'active'`,
      [id]
    )

    if (!studentResult.rows.length) {
      return res.status(404).json({
        message: 'Student not found.',
      })
    }

    const student = studentResult.rows[0]

    // Get all approved projects of this student
    const projectsResult = await pool.query(
      `SELECT
        p.*,
        u.full_name AS student_name,
        u.avatar_url AS student_avatar,
        u.year_level,
        u.section,
        (SELECT COUNT(*)::int FROM project_views v WHERE v.project_id = p.id) AS views
      FROM projects p
      JOIN users u ON u.id = p.user_id
      WHERE p.user_id = $1
        AND p.status = 'approved'
      ORDER BY p.created_at DESC`,
      [id]
    )

    res.set('Cache-Control', 'no-store')

    res.json({
      student,
      projects: projectsResult.rows,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
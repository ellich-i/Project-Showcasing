
const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { randomUUID } = require('crypto')

const pool = require('../db')
const { authenticate, requireAdmin } = require('../middleware/authMiddleware')

const router = express.Router()

// Create the upload folder automatically.
const uploadDirectory = path.join(__dirname, '../../uploads/projects')
fs.mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory)
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    cb(null, `${randomUUID()}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error('Cover image must be JPG, PNG, or WEBP.'))
    }

    cb(null, true)
  },
})

router.use(authenticate)

// Convert technologies input into a PostgreSQL text array.
function parseTechnologies(value) {
  if (!value) return []

  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 20)
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20)
}

// Students: view approved projects.
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.user_id, p.title, p.description, p.category,
              p.technologies, p.cover_image, p.project_url, p.github_url,
              p.created_at, u.full_name AS student_name
       FROM projects p
       JOIN users u ON u.id = p.user_id
       WHERE p.status = 'approved'
       ORDER BY p.created_at DESC`
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// Students: view their own submissions, including pending/rejected.
router.get('/mine', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, title, description, category, technologies,
              cover_image, project_url, github_url, status, created_at
       FROM projects
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// Students: submit a project.
router.post('/', upload.single('cover_image'), async (req, res, next) => {
  try {
    const { title, description, category, project_url, github_url } = req.body

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: 'Project title and description are required.',
      })
    }

    const coverImage = req.file
      ? `/uploads/projects/${req.file.filename}`
      : null

    const technologies = parseTechnologies(req.body.technologies)

    const result = await pool.query(
      `INSERT INTO projects
        (user_id, title, description, category, technologies,
         cover_image, project_url, github_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
       RETURNING *`,
      [
        req.user.id,
        title.trim(),
        description.trim(),
        category?.trim() || null,
        technologies,
        coverImage,
        project_url?.trim() || null,
        github_url?.trim() || null,
      ]
    )

    res.status(201).json({
      message: 'Project submitted. It is waiting for admin approval.',
      project: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// Admin: view all submissions.
router.get('/admin/all', requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.full_name AS student_name, u.email AS student_email
       FROM projects p
       JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC`
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// Admin: approve or reject a project.
router.patch('/admin/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be approved, rejected, or pending.',
      })
    }

    const result = await pool.query(
      `UPDATE projects
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    )

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    res.json({
      message: `Project ${status}.`,
      project: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// Admin: delete a project.
router.delete('/admin/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM projects WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    res.json({ message: 'Project deleted successfully.' })
  } catch (error) {
    next(error)
  }
})

module.exports = router

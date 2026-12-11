const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { randomUUID } = require('crypto')

const pool = require('../db')
const { authenticate, requireAdmin, requireReviewer } = require('../middleware/authMiddleware')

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

// Allowed values (the frontend lists must match these)
const CATEGORIES = [
  'Web Development',
  'Mobile Application',
  'Desktop Application',
  'Information Systems',
  'Game Development',
  'AI / Machine Learning',
  'Networking',
  'Cybersecurity',
  'IoT / Embedded',
  'UI/UX & Design',
  'Other BSIT Projects',
]

const PROJECT_TYPES = [
  'capstone',
  'course_project',
  'assignment',
  'lab_exercise',
  'personal',
  'competition',
  'teaching_material',
]

// Admins manage the platform and do not submit projects
function blockAdmin(req, res, next) {
  if (req.user.role === 'admin') {
    return res.status(403).json({
      message: 'Administrators cannot submit projects.',
    })
  }

  next()
}

// Returns an error message, or null if both labels are OK
function checkLabels(category, projectType) {
  if (category && !CATEGORIES.includes(category)) {
    return 'Please choose a valid category.'
  }
  if (projectType && !PROJECT_TYPES.includes(projectType)) {
    return 'Please choose a valid project type.'
  }
  return null
}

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

// Convert collaborator names into a PostgreSQL text array.
function parseTeamMembers(value) {
  if (!value) return []

  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 50)
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 50)
}

// Reads the contributor ids sent by the form (a JSON list like "[3,7]")
function parseContributorIds(value) {
  if (!value) return []

  let list = value

  if (typeof value === 'string') {
    try {
      list = JSON.parse(value)
    } catch {
      return null
    }
  }

  if (!Array.isArray(list) || list.length > 20) return null

  const ids = list.map(Number)

  if (!ids.every((id) => Number.isInteger(id) && id > 0)) return null

  return [...new Set(ids)]
}

// Checks the picked people. Only active students/teachers can be NEWLY added.
// People already credited on this project can stay.
async function resolveContributors(raw, ownerId, projectId) {
  const ids = parseContributorIds(raw)

  if (ids === null) return { error: 'Invalid collaborator list.' }

  const wanted = ids.filter((id) => id !== ownerId)

  if (!wanted.length) return { ids: [] }

  const found = await pool.query(
    `SELECT u.id FROM users u
     WHERE u.id = ANY($1::int[])
       AND u.role IN ('student', 'teacher')
       AND (
         u.status = 'active'
         OR EXISTS (
           SELECT 1 FROM project_contributors c
           WHERE c.project_id = $2 AND c.user_id = u.id
         )
       )`,
    [wanted, projectId || 0]
  )

  if (found.rows.length !== wanted.length) {
    return { error: 'One or more collaborators are not available.' }
  }

  return { ids: wanted }
}

// Makes the saved list match the picked list
async function saveContributors(projectId, ids) {
  await pool.query(
    `DELETE FROM project_contributors
     WHERE project_id = $1 AND NOT (user_id = ANY($2::int[]))`,
    [projectId, ids]
  )

  if (ids.length) {
    await pool.query(
      `INSERT INTO project_contributors (project_id, user_id)
       SELECT $1, UNNEST($2::int[])
       ON CONFLICT DO NOTHING`,
      [projectId, ids]
    )
  }
}

// NEW: delete the old cover image file from the uploads folder.
function removeCoverFile(coverPath) {
  if (!coverPath) return
  const filePath = path.join(__dirname, '../..', coverPath)
  fs.unlink(filePath, () => { })
}

// View approved projects. Optional filter: ?author=students or ?author=teachers
router.get('/', async (req, res, next) => {
  try {
    const { author } = req.query

    // These two strings are fixed in our code (not typed by the user), so they are safe
    let authorFilter = ''
    if (author === 'students') authorFilter = "AND u.role = 'student'"
    if (author === 'teachers') authorFilter = "AND u.role IN ('teacher', 'admin')"

    const result = await pool.query(
      `SELECT p.id, p.user_id, p.title, p.description, p.category, p.project_type,
              p.technologies, p.team_members, p.cover_image, p.project_url, p.github_url,
              p.created_at, u.full_name AS student_name, u.role AS author_role,
              u.year_level, u.section,
              (SELECT COUNT(*)::int FROM project_likes l WHERE l.project_id = p.id) AS like_count,
              (SELECT COUNT(*)::int FROM project_views v WHERE v.project_id = p.id) AS views,
              EXISTS (SELECT 1 FROM project_likes l
                      WHERE l.project_id = p.id AND l.user_id = $1) AS liked_by_me,
              EXISTS (SELECT 1 FROM project_saves s
                      WHERE s.project_id = p.id AND s.user_id = $1) AS saved_by_me
       FROM projects p
       LEFT JOIN users u ON u.id = p.user_id
       WHERE p.status = 'approved' ${authorFilter}
       ORDER BY p.created_at DESC`,
      [req.user.id]
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// View your own submissions, including pending/rejected.
router.get('/mine', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.user_id, p.title, p.description, p.category, p.project_type,
              p.technologies, p.team_members, p.cover_image, p.project_url,
              p.github_url, p.status, p.rejection_reason, p.created_at,
              COALESCE(
                (SELECT json_agg(
                          json_build_object('id', u.id, 'full_name', u.full_name, 'role', u.role)
                          ORDER BY u.full_name
                        )
                 FROM project_contributors c
                 JOIN users u ON u.id = c.user_id
                 WHERE c.project_id = p.id),
                '[]'::json
              ) AS contributors
       FROM projects p
       WHERE p.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.user.id]
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// Submit a project (students and teachers).
router.post('/', blockAdmin, upload.single('cover_image'), async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      project_type,
      project_url,
      github_url,
    } = req.body

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: 'Project title and description are required.',
      })
    }

    const labelError = checkLabels(category?.trim(), project_type?.trim())
    if (labelError) {
      return res.status(400).json({ message: labelError })
    }

    const contributors = await resolveContributors(
      req.body.contributor_ids,
      req.user.id,
      null
    )
    if (contributors.error) {
      return res.status(400).json({ message: contributors.error })
    }

    const coverImage = req.file
      ? `/uploads/projects/${req.file.filename}`
      : null

    const technologies = parseTechnologies(req.body.technologies)
    const teamMembers = parseTeamMembers(req.body.team_members)

    const result = await pool.query(
      `INSERT INTO projects
        (user_id, title, description, category, project_type, technologies,
         team_members, cover_image, project_url, github_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')
       RETURNING *`,
      [
        req.user.id,
        title.trim(),
        description.trim(),
        category?.trim() || null,
        project_type?.trim() || null,
        technologies,
        teamMembers,
        coverImage,
        project_url?.trim() || null,
        github_url?.trim() || null,
      ]
    )

    await saveContributors(result.rows[0].id, contributors.ids)

    res.status(201).json({
      message: 'Project submitted. It is waiting for approval.',
      project: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// Only the owner can edit a project (admins review, they don't edit).
router.patch('/:id', upload.single('cover_image'), async (req, res, next) => {
  try {
    const found = await pool.query('SELECT * FROM projects WHERE id = $1', [
      req.params.id,
    ])
    const project = found.rows[0]

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    const isOwner = String(project.user_id) === String(req.user.id)

    if (!isOwner) {
      return res.status(403).json({
        message: 'Only the owner can edit this project.',
      })
    }

    const {
      title,
      description,
      category,
      project_type,
      project_url,
      github_url,
    } = req.body

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: 'Project title and description are required.',
      })
    }

    const labelError = checkLabels(category?.trim(), project_type?.trim())
    if (labelError) {
      return res.status(400).json({ message: labelError })
    }

    const coverImage = req.file
      ? `/uploads/projects/${req.file.filename}`
      : project.cover_image

    const technologies = parseTechnologies(req.body.technologies)
    const teamMembers = parseTeamMembers(req.body.team_members)

    // If the owner edits a REJECTED project, it goes back to pending (resubmitted)
    const resubmit = isOwner && !isAdmin && project.status === 'rejected'
    const newStatus = resubmit ? 'pending' : project.status
    const newReason = resubmit ? null : project.rejection_reason

    const result = await pool.query(
      `UPDATE projects
       SET title = $1, description = $2, category = $3, project_type = $4,
           technologies = $5, team_members = $6, cover_image = $7, project_url = $8,
           github_url = $9, status = $10, rejection_reason = $11,
           updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        category?.trim() || null,
        project_type?.trim() || null,
        technologies,
        teamMembers,
        coverImage,
        project_url?.trim() || null,
        github_url?.trim() || null,
        newStatus,
        newReason,
        req.params.id,
      ]
    )

    // A new image replaced the old one, so remove the old file.
    if (req.file && project.cover_image) {
      removeCoverFile(project.cover_image)
    }

    res.json({
      message: 'Project updated.',
      project: result.rows[0],
    })
  } catch (error) {
    next(error)
  }
})

// NEW: owner (or admin) can delete a project.
router.delete('/:id', async (req, res, next) => {
  try {
    const found = await pool.query('SELECT * FROM projects WHERE id = $1', [
      req.params.id,
    ])
    const project = found.rows[0]

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    const isOwner = String(project.user_id) === String(req.user.id)
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'You can only delete your own projects.',
      })
    }

    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id])
    removeCoverFile(project.cover_image)

    res.json({ message: 'Project deleted successfully.' })
  } catch (error) {
    next(error)
  }
})

// Admin: view all submissions.
router.get('/admin/all', requireReviewer, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.full_name AS student_name, u.email AS student_email,
              u.role AS author_role
       FROM projects p
       LEFT JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC`
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// Admin: approve or reject a project (a reason is required to reject).
router.patch('/admin/:id/status', requireReviewer, async (req, res, next) => {
  try {
    const { status, reason } = req.body

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be approved, rejected, or pending.',
      })
    }

    const cleanReason = typeof reason === 'string' ? reason.trim() : ''

    if (status === 'rejected' && !cleanReason) {
      return res.status(400).json({
        message: 'Please give a reason for rejecting this project.',
      })
    }

    if (cleanReason.length > 500) {
      return res.status(400).json({
        message: 'The reason must be 500 characters or fewer.',
      })
    }
    // A teacher cannot review their own project (admins are exempt)
    if (req.user.role === 'teacher') {
      const owner = await pool.query(
        'SELECT user_id FROM projects WHERE id = $1',
        [req.params.id]
      )

      if (owner.rows[0] && String(owner.rows[0].user_id) === String(req.user.id)) {
        return res.status(403).json({ message: 'You cannot review your own project.' })
      }
    }
    const result = await pool.query(
      `UPDATE projects
       SET status = $1, rejection_reason = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status, status === 'rejected' ? cleanReason : null, req.params.id]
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
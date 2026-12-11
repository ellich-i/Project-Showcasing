const express = require('express')

const pool = require('../db')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(authenticate)

// Reject ids like "abc" before they reach the database.
function validId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ message: 'Invalid project id.' })
  }
  next()
}

// Only approved projects can be liked or saved.
async function isApproved(projectId) {
  const result = await pool.query(
    "SELECT 1 FROM projects WHERE id = $1 AND status = 'approved'",
    [projectId]
  )
  return result.rows.length > 0
}

async function likeCount(projectId) {
  const result = await pool.query(
    'SELECT COUNT(*)::int AS total FROM project_likes WHERE project_id = $1',
    [projectId]
  )
  return result.rows[0].total
}

// Saved projects of the signed-in user (newest saved first).
// This route must stay above the "/:id" routes.
router.get('/saved', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.user_id, p.title, p.description, p.category, p.project_type,
              p.technologies, p.team_members, p.cover_image, p.created_at,
              u.full_name AS student_name, u.role AS author_role,
              u.year_level, u.section,
              (SELECT COUNT(*)::int FROM project_likes l WHERE l.project_id = p.id) AS like_count,
              (SELECT COUNT(*)::int FROM project_views v WHERE v.project_id = p.id) AS views,
              EXISTS (SELECT 1 FROM project_likes l
                      WHERE l.project_id = p.id AND l.user_id = $1) AS liked_by_me,
              TRUE AS saved_by_me,
              s.created_at AS saved_at
       FROM project_saves s
       JOIN projects p ON p.id = s.project_id
       LEFT JOIN users u ON u.id = p.user_id
       WHERE s.user_id = $1 AND p.status = 'approved'
       ORDER BY s.created_at DESC`,
      [req.user.id]
    )

    res.json({ projects: result.rows })
  } catch (error) {
    next(error)
  }
})

// Like a project
router.post('/:id/like', validId, async (req, res, next) => {
  try {
    if (!(await isApproved(req.params.id))) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    await pool.query(
      `INSERT INTO project_likes (user_id, project_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [req.user.id, req.params.id]
    )

    res.json({ liked: true, like_count: await likeCount(req.params.id) })
  } catch (error) {
    next(error)
  }
})

// Remove your like
router.delete('/:id/like', validId, async (req, res, next) => {
  try {
    await pool.query(
      'DELETE FROM project_likes WHERE user_id = $1 AND project_id = $2',
      [req.user.id, req.params.id]
    )

    res.json({ liked: false, like_count: await likeCount(req.params.id) })
  } catch (error) {
    next(error)
  }
})

// Save a project
router.post('/:id/save', validId, async (req, res, next) => {
  try {
    if (!(await isApproved(req.params.id))) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    await pool.query(
      `INSERT INTO project_saves (user_id, project_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [req.user.id, req.params.id]
    )

    res.json({ saved: true })
  } catch (error) {
    next(error)
  }
})

// Remove a saved project
router.delete('/:id/save', validId, async (req, res, next) => {
  try {
    await pool.query(
      'DELETE FROM project_saves WHERE user_id = $1 AND project_id = $2',
      [req.user.id, req.params.id]
    )

    res.json({ saved: false })
  } catch (error) {
    next(error)
  }
})

module.exports = router
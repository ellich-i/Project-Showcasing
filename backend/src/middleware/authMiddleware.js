
const jwt = require('jsonwebtoken')
const pool = require('../db')

async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.token

    if (!token) {
      return res.status(401).json({ message: 'Please sign in.' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    })

    const result = await pool.query(
      'SELECT id, full_name, email, role, status, avatar_url, bio, year_level, section, student_id FROM users WHERE id = $1',
      [decoded.id]
    )

    if (!result.rows.length) {
      return res.status(401).json({ message: 'Account not found.' })
    }
    
    // Suspended accounts are signed out right away, even with a valid cookie
    if (result.rows[0].status !== 'active') {
      return res.status(401).json({ message: 'Please sign in again.' })
    }

    req.user = result.rows[0]
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Please sign in again.' })
    }

    next(error)
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' })
  }

  next()
}

// Admins and teachers can review projects
function requireReviewer(req, res, next) {
  if (!req.user || !['admin', 'teacher'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Reviewer access required.' })
  }

  next()
}

module.exports = { authenticate, requireAdmin, requireReviewer }

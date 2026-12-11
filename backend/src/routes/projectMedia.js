const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { randomUUID } = require('crypto')

const pool = require('../db')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()

const uploadDirectory = path.join(__dirname, '../../uploads/projects')
fs.mkdirSync(uploadDirectory, { recursive: true })

const MEDIA_TYPES = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'image/gif': 'image',
  'video/mp4': 'video',
  'video/webm': 'video',
  'application/pdf': 'document',
  'application/msword': 'document',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document',
  'application/vnd.ms-powerpoint': 'document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'document',
  'application/zip': 'document',
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDirectory),
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase()
      cb(null, `${randomUUID()}${extension}`)
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024, files: 10, fieldSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!MEDIA_TYPES[file.mimetype]) {
      return cb(new Error('Use images, MP4/WebM videos, PDF, Word, PowerPoint or ZIP files.'))
    }
    cb(null, true)
  },
})

function parseList(value) {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function removeUploaded(files) {
  ; (files || []).forEach((file) => fs.unlink(file.path, () => { }))
}

router.use(authenticate)

// One project with all its photos, videos, documents and links
router.get('/:id', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) return next()

    const project = await pool.query(
      `SELECT p.id, p.user_id, p.title, p.description, p.category, p.project_type,
              p.technologies, p.team_members, p.cover_image, p.project_url, p.github_url,
              p.project_type, p.status, p.rejection_reason, p.created_at,
              u.full_name AS student_name, u.avatar_url AS student_avatar,
              u.email AS student_email, u.year_level, u.section,
              (SELECT COUNT(*)::int FROM project_likes l WHERE l.project_id = p.id) AS like_count,
              EXISTS (SELECT 1 FROM project_likes l
                      WHERE l.project_id = p.id AND l.user_id = $2) AS liked_by_me,
              EXISTS (SELECT 1 FROM project_saves s
                      WHERE s.project_id = p.id AND s.user_id = $2) AS saved_by_me
       FROM projects p
              LEFT JOIN users u ON u.id = p.user_id
       WHERE p.id = $1`,
      [req.params.id, req.user.id]
    )

    const row = project.rows[0]

    if (
      !row ||
      (row.status !== 'approved' &&
        String(row.user_id) !== String(req.user.id) &&
        !['admin', 'teacher'].includes(req.user.role))
    ) {
      return res.status(404).json({ message: 'Project not found.' })
    }

    // Count a view: approved projects only, and not the owner's own visits.
    // One row per user, so each person is counted once (unique visitors).
    const isOwner = String(row.user_id) === String(req.user.id)
    if (row.status === 'approved' && !isOwner) {
      await pool.query(
        `INSERT INTO project_views (user_id, project_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, project_id)
         DO UPDATE SET last_viewed_at = NOW()`,
        [req.user.id, row.id]
      )
    }

    const viewCount = await pool.query(
      'SELECT COUNT(*)::int AS total FROM project_views WHERE project_id = $1',
      [row.id]
    )
    row.views = viewCount.rows[0].total

    // Students only see the email of their own project
    if (!isOwner && req.user.role !== 'admin') {
      delete row.student_email
    }

    const media = await pool.query(
      `SELECT id, media_type, url, original_name, caption
       FROM project_media WHERE project_id = $1 ORDER BY id`,
      [req.params.id]
    )

    const contributors = await pool.query(
      `SELECT u.id, u.full_name, u.role
       FROM project_contributors c
       JOIN users u ON u.id = c.user_id
       WHERE c.project_id = $1
       ORDER BY u.full_name`,
      [req.params.id]
    )

    res.json({
      project: { ...row, media: media.rows, contributors: contributors.rows },
    })
  } catch (error) {
    next(error)
  }
})

// Add files and links (each with a caption) to YOUR project
router.post('/:id/media', (req, res, next) => {
  upload.array('files', 10)(req, res, async (uploadError) => {
    const files = req.files || []

    if (uploadError) {
      return res.status(400).json({ message: uploadError.message })
    }

    try {
      if (!/^\d+$/.test(req.params.id)) {
        removeUploaded(files)
        return res.status(400).json({ message: 'Invalid project id.' })
      }

      const owner = await pool.query(
        'SELECT user_id FROM projects WHERE id = $1',
        [req.params.id]
      )

      if (!owner.rows[0]) {
        removeUploaded(files)
        return res.status(404).json({ message: 'Project not found.' })
      }

      if (owner.rows[0].user_id !== req.user.id) {
        removeUploaded(files)
        return res.status(403).json({ message: 'You can only add to your own projects.' })
      }

      const captions = parseList(req.body.captions)
      const links = parseList(req.body.links)

      for (let i = 0; i < files.length; i++) {
        await pool.query(
          `INSERT INTO project_media (project_id, media_type, url, original_name, caption)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            req.params.id,
            MEDIA_TYPES[files[i].mimetype],
            `/uploads/projects/${files[i].filename}`,
            files[i].originalname,
            String(captions[i] || ''),
          ]
        )
      }

      for (const link of links) {
        const url = String(link.url || '').trim()

        if (!/^https?:\/\//i.test(url)) continue

        await pool.query(
          `INSERT INTO project_media (project_id, media_type, url, caption)
           VALUES ($1, 'link', $2, $3)`,
          [req.params.id, url, String(link.caption || '')]
        )
      }

      res.status(201).json({ message: 'Media added.' })
    } catch (error) {
      removeUploaded(files)
      next(error)
    }
  })
})

// Edit a caption (yours only)
router.patch('/media/:mediaId', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.mediaId)) {
      return res.status(400).json({ message: 'Invalid media id.' })
    }

    const result = await pool.query(
      `UPDATE project_media m SET caption = $1
       FROM projects p
       WHERE m.id = $2 AND m.project_id = p.id AND p.user_id = $3
       RETURNING m.id, m.caption`,
      [String(req.body.caption || ''), req.params.mediaId, req.user.id]
    )

    if (!result.rows[0]) {
      return res.status(404).json({ message: 'Media not found.' })
    }

    res.json({ media: result.rows[0] })
  } catch (error) {
    next(error)
  }
})

// Remove one media item (yours only)
router.delete('/media/:mediaId', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.mediaId)) {
      return res.status(400).json({ message: 'Invalid media id.' })
    }

    const result = await pool.query(
      `DELETE FROM project_media m USING projects p
       WHERE m.id = $1 AND m.project_id = p.id AND p.user_id = $2
       RETURNING m.url, m.media_type`,
      [req.params.mediaId, req.user.id]
    )

    if (!result.rows[0]) {
      return res.status(404).json({ message: 'Media not found.' })
    }

    if (result.rows[0].media_type !== 'link') {
      fs.unlink(path.join(__dirname, '../..', result.rows[0].url), () => { })
    }

    res.json({ message: 'Removed.' })
  } catch (error) {
    next(error)
  }
})

module.exports = router
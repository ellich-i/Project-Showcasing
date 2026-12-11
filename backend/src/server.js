require('dotenv').config({
  path: require('path').join(__dirname, '../.env'),
})

const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const path = require('path')

const app = express()
const origin = process.env.FRONTEND_URL || 'http://localhost:5173'

if (
  !process.env.DATABASE_URL ||
  (process.env.JWT_SECRET || '').length < 32
) {
  throw new Error('Configure DATABASE_URL and JWT_SECRET in backend/.env')
}

app.use(cors({ origin, credentials: true }))
app.use(express.json({ limit: '16kb' }))
app.use(cookieParser())

app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.use('/api/auth', (req, res, next) => {
  if (
    req.method === 'POST' &&
    req.headers.origin &&
    req.headers.origin !== origin
  ) {
    return res.status(403).json({
      message: 'Request origin not allowed.',
    })
  }

  next()
})

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'BSIT Showcase API is running',
  })
})

app.use('/api/auth', require('./routes/auth'))
app.use('/api/users', require('./routes/users'))
app.use('/api/projects', require('./routes/interactions')) // likes + saved
app.use('/api/projects', require('./routes/projects')) // NEW
app.use('/api/projects', require('./routes/projectMedia'))

app.use((err, req, res, next) => {
  console.error(err.message)

  res.status(err.status || 500).json({
    message: 'Unable to process request.',
  })
})

const port = process.env.PORT || 5000

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`)
})
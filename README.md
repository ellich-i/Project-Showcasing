# BSIT Showcase 🎓

A web-based student project portfolio platform for BSIT students of PUP Calauan. Students and teachers can publish IT-related projects, credit their collaborators, and browse the work of others. Submitted projects are reviewed before they appear in the gallery.

## Features

- Student and teacher registration (teacher accounts need an access code from an administrator)
- Project submission with description, category, project type, technologies, cover image, files, and links
- Collaborators are credited through real accounts, so a project appears on each contributor's profile
- Review of submissions by administrators and teachers (approve, or reject with a reason)
- Project gallery with search and filters by category, project type, and author
- Student profiles, likes, saved projects, and view counts
- Administrator dashboard for user management, roles, password resets, and teacher codes

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (using the `pg` package)
- **Auth:** JWT in an HTTP-only cookie, passwords hashed with bcryptjs
- **API style:** REST (tested with Postman)

## Project Structure

```text
Project-Showcasing/
├── backend/
│   ├── sql/          # Database setup scripts
│   └── src/          # Express API (routes, middleware, db)
├── frontend/         # React app
├── .gitignore
└── README.md
```

## Run Locally

Requirements: [Node.js LTS](https://nodejs.org), [PostgreSQL](https://www.postgresql.org/download/), and Git.

### 1. Clone the repository

```powershell
git clone https://github.com/ellich-i/Project-Showcasing.git
cd Project-Showcasing
```

### 2. Set up the database

Create an empty database (for example `project_showcase`) in pgAdmin. Then open the Query Tool for that database and run these files from `backend/sql/`, in this order:

1. `users.sql`
2. `projects.sql`
3. `interactions.sql`

### 3. Start the backend

```powershell
cd backend
npm install
copy .env.example .env
```

Open `backend/.env` and fill in your values:

| Variable | Meaning |
|----------|---------|
| `PORT` | API port (default `5000`) |
| `DATABASE_URL` | Your PostgreSQL connection string |
| `JWT_SECRET` | A random secret of at least 32 characters |
| `FRONTEND_URL` | Frontend address (default `http://localhost:5173`) |
| `NODE_ENV` | `development` |

Then run:

```powershell
npm run dev
```

Check `http://localhost:5000/api/health`. You should see:

```json
{"status":"ok","message":"BSIT Showcase API is running"}
```

### 4. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Scripts

| Location | Command | What it does |
|----------|---------|--------------|
| `backend/` | `npm run dev` | Starts the API and restarts it when files change |
| `backend/` | `npm start` | Starts the API normally |
| `frontend/` | `npm run dev` | Starts the Vite dev server |
| `frontend/` | `npm run build` | Builds the frontend for production |
| `frontend/` | `npm run lint` | Checks the code with Oxlint |

## Team Workflow

1. Never push directly to `main`.
2. Update `main` before starting work: `git checkout main`, then `git pull origin main`
3. Create your own branch: `git checkout -b feature/your-task-name`
4. Commit small and often: `git add <files>`, then `git commit -m "feat: short message"`
5. Push your branch: `git push -u origin feature/your-task-name`
6. Open a pull request on GitHub and ask a groupmate to review it. Do not merge your own pull request.

Commit prefixes: `feat:` new feature, `fix:` bug fix, `docs:` documentation, `chore:` setup or cleanup.

## Rules

- Never commit `.env`, passwords, or secrets.
- Never commit real student data. Use fake data for testing.
- Uploaded files go in `backend/uploads/`, which is ignored by Git.
- Backend code goes in `backend/`, frontend code goes in `frontend/`.
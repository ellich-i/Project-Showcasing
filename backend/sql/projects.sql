-- BSIT year and section for each student
ALTER TABLE users ADD COLUMN IF NOT EXISTS year_level SMALLINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS section VARCHAR(10);

-- Projects table (matches the teammate's projects.js)
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category VARCHAR(50),
  technologies TEXT[] NOT NULL DEFAULT '{}',
  team_members TEXT[] NOT NULL DEFAULT '{}',
  cover_image TEXT,
  project_url TEXT,
  github_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- If the table already existed, make sure every column the code needs is there
ALTER TABLE projects ADD COLUMN IF NOT EXISTS technologies TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS team_members TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS github_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'pending';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE projects ALTER COLUMN category DROP NOT NULL;

-- Photos, videos, documents and links, each with its own caption (no word limit)
CREATE TABLE IF NOT EXISTS project_media (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('image', 'video', 'document', 'link')),
  url TEXT NOT NULL,
  original_name VARCHAR(255),
  caption TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Kind of work: capstone, course_project, assignment, lab_exercise, personal, competition, teaching_material
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_type VARCHAR(30);

-- Why a project was rejected (shown to the student)
ALTER TABLE projects ADD COLUMN IF NOT EXISTS rejection_reason TEXT;


-- Keep projects when an account is deleted (the owner shows as "Former member")
ALTER TABLE projects ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_user_id_fkey;
ALTER TABLE projects ADD CONSTRAINT projects_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

  
-- People credited on a project (the owner stays in projects.user_id).
-- If an account is deleted, only its credit disappears.
CREATE TABLE IF NOT EXISTS project_contributors (
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_project_contributors_user
  ON project_contributors (user_id);
-- Likes and saved projects
-- Run this once in pgAdmin (Query Tool on it_showcase_hub).

CREATE TABLE IF NOT EXISTS project_likes (
  user_id    INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, project_id)
);
CREATE INDEX IF NOT EXISTS project_likes_project_idx ON project_likes (project_id);

CREATE TABLE IF NOT EXISTS project_saves (
  user_id    INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, project_id)
);
CREATE INDEX IF NOT EXISTS project_saves_user_idx ON project_saves (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS project_views (
  user_id        INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  project_id     INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  first_viewed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_viewed_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, project_id)
);
CREATE INDEX IF NOT EXISTS project_views_project_idx ON project_views (project_id);
-- Netlify Database migration: applied automatically on deploy.
CREATE TABLE IF NOT EXISTS entries (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT 'Anonymous',
  team TEXT NOT NULL DEFAULT 'Team',
  body JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS entries_created_idx ON entries (created_at DESC);

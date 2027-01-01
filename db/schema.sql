-- Minimal table used by the health check and the Realtime live query.
CREATE TABLE IF NOT EXISTS health_checks (
  id serial PRIMARY KEY,
  checked_at timestamptz NOT NULL DEFAULT now()
);

-- The app creates this table automatically on first use.
-- Run it manually only if you prefer (Neon SQL editor).
CREATE TABLE IF NOT EXISTS submissions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  name_key    text NOT NULL UNIQUE,
  answers     jsonb NOT NULL,
  correct     int  NOT NULL,
  total       int  NOT NULL,
  duration_ms int  NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

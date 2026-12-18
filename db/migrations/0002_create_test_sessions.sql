-- Server-side record of every generated vocabulary test.
-- `questions` holds the trusted answers and explanations; they are never sent to the client.
CREATE TABLE IF NOT EXISTS test_sessions (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  question_count   integer     NOT NULL CHECK (question_count > 0),
  duration_seconds integer     NOT NULL CHECK (duration_seconds > 0),
  questions        jsonb       NOT NULL,
  started_at       timestamptz NOT NULL DEFAULT now(),
  submitted_at     timestamptz,
  answers          jsonb,
  result           jsonb,
  ai_explanations  jsonb
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS test_sessions_started_at_idx ON test_sessions (started_at);

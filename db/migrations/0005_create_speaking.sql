-- Speaking Buddy: conversations the student chose to keep (transcript + AI feedback + AI summary).
CREATE TABLE IF NOT EXISTS speaking_sessions (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  mode             text        NOT NULL DEFAULT 'chat' CHECK (mode IN ('chat', 'ielts')),
  level            text        NOT NULL DEFAULT 'intermediate' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  topic            text        NOT NULL DEFAULT '',
  turns            integer     NOT NULL DEFAULT 0,
  duration_seconds integer     NOT NULL DEFAULT 0,
  transcript       jsonb       NOT NULL DEFAULT '[]',
  summary          jsonb       NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS speaking_sessions_created_at_idx ON speaking_sessions (created_at DESC);

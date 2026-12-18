-- Writing Coach: corrections the student chose to keep.
CREATE TABLE IF NOT EXISTS writing_entries (
  id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source          text        NOT NULL DEFAULT 'check' CHECK (source IN ('check', 'translation')),
  original        text        NOT NULL CHECK (btrim(original) <> ''),
  corrected       text        NOT NULL,
  bangla          text        NOT NULL DEFAULT '',
  advanced        text        NOT NULL DEFAULT '',
  advanced_bangla text        NOT NULL DEFAULT '',
  mistakes        jsonb       NOT NULL DEFAULT '[]',
  upgrades        jsonb       NOT NULL DEFAULT '[]',
  created_at      timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS writing_entries_created_at_idx ON writing_entries (created_at DESC);
--> statement-breakpoint
-- Bangla -> English translation exercises. The model answer stays on the server until the student submits.
CREATE TABLE IF NOT EXISTS translation_exercises (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  bangla     text        NOT NULL,
  reference  text        NOT NULL,
  level      text        NOT NULL DEFAULT 'medium',
  created_at timestamptz NOT NULL DEFAULT now()
);

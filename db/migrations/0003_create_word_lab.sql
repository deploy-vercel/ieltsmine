-- Word Lab: one row per word the student looked up, with its Bengali meaning and
-- 3 IELTS-standard example sentences (each with a Bangla translation) stored as JSON:
-- [{ "english": "...", "bangla": "..." }, ...]
CREATE TABLE IF NOT EXISTS word_lab (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  word       text        NOT NULL CHECK (btrim(word) <> ''),
  meaning    text        NOT NULL CHECK (btrim(meaning) <> ''),
  sentences  jsonb       NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS word_lab_word_unique_idx ON word_lab (lower(word));

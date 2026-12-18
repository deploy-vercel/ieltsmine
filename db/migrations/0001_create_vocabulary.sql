-- Vocabulary table: one row per English word.
CREATE TABLE IF NOT EXISTS vocabulary (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  word       text        NOT NULL CHECK (btrim(word) <> ''),
  synonyms   text[]      NOT NULL DEFAULT '{}',
  antonyms   text[]      NOT NULL DEFAULT '{}',
  meaning    text        NOT NULL CHECK (btrim(meaning) <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
-- Prevents duplicates (case-insensitive) and powers the ON CONFLICT upsert.
CREATE UNIQUE INDEX IF NOT EXISTS vocabulary_word_unique_idx ON vocabulary (lower(word));
--> statement-breakpoint
-- Speeds up alphabetical filtering (lower(word) LIKE 'a%').
CREATE INDEX IF NOT EXISTS vocabulary_word_prefix_idx ON vocabulary (lower(word) text_pattern_ops);

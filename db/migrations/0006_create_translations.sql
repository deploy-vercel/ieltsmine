-- Translation Studio: a Bangla text the student translated, with the same meaning written
-- at three English levels (beginner / medium / advanced). Saved rows also feed the translation test.
CREATE TABLE IF NOT EXISTS translations (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bangla     text        NOT NULL CHECK (btrim(bangla) <> ''),
  beginner   text        NOT NULL CHECK (btrim(beginner) <> ''),
  medium     text        NOT NULL CHECK (btrim(medium) <> ''),
  advanced   text        NOT NULL CHECK (btrim(advanced) <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
-- The same Bangla text is stored once; saving it again refreshes its English versions.
CREATE UNIQUE INDEX IF NOT EXISTS translations_bangla_unique_idx ON translations (lower(bangla));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS translations_created_at_idx ON translations (created_at DESC);

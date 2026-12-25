-- Expressions & Idioms: IELTS high-impact expressions and idioms (from the uploaded study sheets),
-- each with its Bangla meaning, an example sentence and the source image it came from.
CREATE TABLE IF NOT EXISTS expressions (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind        text        NOT NULL CHECK (kind IN ('expression', 'idiom')),
  position    integer     NOT NULL CHECK (position > 0),
  category    text        NOT NULL CHECK (btrim(category) <> ''),
  category_bn text        NOT NULL DEFAULT '',
  phrase      text        NOT NULL CHECK (btrim(phrase) <> ''),
  meaning     text        NOT NULL CHECK (btrim(meaning) <> ''),
  example     text        NOT NULL CHECK (btrim(example) <> ''),
  image       text        NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
-- The number printed on the sheet is unique per kind, so re-importing updates rows instead of duplicating them.
CREATE UNIQUE INDEX IF NOT EXISTS expressions_kind_position_idx ON expressions (kind, position);

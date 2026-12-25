-- Connectors: the 200 essential IELTS connectors (from the uploaded study sheets),
-- each with its Bangla meaning, an example sentence, its category and the source image it came from.
CREATE TABLE IF NOT EXISTS connectors (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  position    integer     NOT NULL CHECK (position > 0),
  category    text        NOT NULL CHECK (btrim(category) <> ''),
  category_bn text        NOT NULL DEFAULT '',
  connector   text        NOT NULL CHECK (btrim(connector) <> ''),
  meaning     text        NOT NULL CHECK (btrim(meaning) <> ''),
  example     text        NOT NULL CHECK (btrim(example) <> ''),
  image       text        NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
-- The number printed on the sheet is unique, so re-importing updates rows instead of duplicating them.
CREATE UNIQUE INDEX IF NOT EXISTS connectors_position_idx ON connectors (position);

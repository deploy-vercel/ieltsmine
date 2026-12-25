import { readFile } from "node:fs/promises";
import { query } from "../db/client";
import { parseVocabularyText, type ParsedVocabularyEntry, type ParseResult } from "./parser";

const BATCH_SIZE = 100;

export interface ImportReport {
  parsed: number;
  inserted: number;
  updated: number;
  unchanged: number;
  invalid: ParseResult["invalid"];
  duplicatesInFile: ParseResult["duplicates"];
}

/**
 * Idempotent bulk upsert keyed on lower(word):
 * - new words are inserted
 * - existing words are updated only if something changed
 * - re-running the import never creates duplicates
 */
async function upsertBatch(
  batch: ParsedVocabularyEntry[],
  skipExisting: boolean,
  fillGaps: boolean,
): Promise<{ inserted: number; updated: number }> {
  if (fillGaps) {
    // New words are inserted. For existing words ONLY empty synonyms/antonyms are filled in;
    // meaning and any non-empty list stay exactly as they are.
    const rows = await query<{ inserted: boolean }>(
      `INSERT INTO vocabulary (word, synonyms, antonyms, meaning)
       SELECT r.word,
              ARRAY(SELECT jsonb_array_elements_text(r.synonyms)),
              ARRAY(SELECT jsonb_array_elements_text(r.antonyms)),
              r.meaning
         FROM jsonb_to_recordset($1::jsonb) AS r(word text, synonyms jsonb, antonyms jsonb, meaning text)
       ON CONFLICT (lower(word)) DO UPDATE
          SET synonyms = CASE WHEN coalesce(cardinality(vocabulary.synonyms), 0) = 0
                              THEN EXCLUDED.synonyms ELSE vocabulary.synonyms END,
              antonyms = CASE WHEN coalesce(cardinality(vocabulary.antonyms), 0) = 0
                              THEN EXCLUDED.antonyms ELSE vocabulary.antonyms END
        WHERE (coalesce(cardinality(vocabulary.synonyms), 0) = 0 AND coalesce(cardinality(EXCLUDED.synonyms), 0) > 0)
           OR (coalesce(cardinality(vocabulary.antonyms), 0) = 0 AND coalesce(cardinality(EXCLUDED.antonyms), 0) > 0)
       RETURNING (xmax = 0) AS inserted`,
      [JSON.stringify(batch)],
    );
    const inserted = rows.filter((r) => r.inserted === true).length;
    return { inserted, updated: rows.length - inserted };
  }
  if (skipExisting) {
    // Insert-only: words already in the table keep their current synonyms/antonyms/meaning.
    const rows = await query<{ id: number }>(
      `INSERT INTO vocabulary (word, synonyms, antonyms, meaning)
       SELECT r.word,
              ARRAY(SELECT jsonb_array_elements_text(r.synonyms)),
              ARRAY(SELECT jsonb_array_elements_text(r.antonyms)),
              r.meaning
         FROM jsonb_to_recordset($1::jsonb) AS r(word text, synonyms jsonb, antonyms jsonb, meaning text)
       ON CONFLICT (lower(word)) DO NOTHING
       RETURNING id`,
      [JSON.stringify(batch)],
    );
    return { inserted: rows.length, updated: 0 };
  }
  const rows = await query<{ inserted: boolean }>(
    `INSERT INTO vocabulary (word, synonyms, antonyms, meaning)
     SELECT r.word,
            ARRAY(SELECT jsonb_array_elements_text(r.synonyms)),
            ARRAY(SELECT jsonb_array_elements_text(r.antonyms)),
            r.meaning
       FROM jsonb_to_recordset($1::jsonb) AS r(word text, synonyms jsonb, antonyms jsonb, meaning text)
     ON CONFLICT (lower(word)) DO UPDATE
        SET synonyms = EXCLUDED.synonyms,
            antonyms = EXCLUDED.antonyms,
            meaning  = EXCLUDED.meaning
      WHERE (vocabulary.synonyms, vocabulary.antonyms, vocabulary.meaning)
            IS DISTINCT FROM (EXCLUDED.synonyms, EXCLUDED.antonyms, EXCLUDED.meaning)
     RETURNING (xmax = 0) AS inserted`,
    [JSON.stringify(batch)],
  );
  const inserted = rows.filter((r) => r.inserted === true).length;
  return { inserted, updated: rows.length - inserted };
}

export interface ImportOptions {
  /** When true, words that already exist are left untouched (insert-only). */
  skipExisting?: boolean;
  /** When true, new words are inserted and existing words only get EMPTY synonyms/antonyms filled in. */
  fillGaps?: boolean;
}

export async function importVocabularyText(text: string, options: ImportOptions = {}): Promise<ImportReport> {
  const parsed = parseVocabularyText(text);
  let inserted = 0;
  let updated = 0;

  for (let i = 0; i < parsed.entries.length; i += BATCH_SIZE) {
    const result = await upsertBatch(
      parsed.entries.slice(i, i + BATCH_SIZE),
      options.skipExisting === true,
      options.fillGaps === true,
    );
    inserted += result.inserted;
    updated += result.updated;
  }

  return {
    parsed: parsed.entries.length,
    inserted,
    updated,
    unchanged: parsed.entries.length - inserted - updated,
    invalid: parsed.invalid,
    duplicatesInFile: parsed.duplicates,
  };
}

export async function importVocabularyFile(filePath: string, options: ImportOptions = {}): Promise<ImportReport> {
  const text = await readFile(filePath, "utf8");
  return importVocabularyText(text, options);
}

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
async function upsertBatch(batch: ParsedVocabularyEntry[]): Promise<{ inserted: number; updated: number }> {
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

export async function importVocabularyText(text: string): Promise<ImportReport> {
  const parsed = parseVocabularyText(text);
  let inserted = 0;
  let updated = 0;

  for (let i = 0; i < parsed.entries.length; i += BATCH_SIZE) {
    const result = await upsertBatch(parsed.entries.slice(i, i + BATCH_SIZE));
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

export async function importVocabularyFile(filePath: string): Promise<ImportReport> {
  const text = await readFile(filePath, "utf8");
  return importVocabularyText(text);
}

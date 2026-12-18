import { query } from "../db/client";
import { generateTranslation } from "../ai/translation-generator";
import { ApiError } from "../errors";
import type { SaveTranslationInput } from "../validation/schemas";
import type { GeneratedTranslation, SavedTranslation, StudioLevel } from "@/types/translation";

interface TranslationRow {
  id: number;
  bangla: string;
  beginner: string;
  medium: string;
  advanced: string;
  created_at: string | Date;
}

const COLUMNS = "id, bangla, beginner, medium, advanced, created_at";

function toSaved(row: TranslationRow): SavedTranslation {
  return {
    id: Number(row.id),
    bangla: row.bangla,
    beginner: row.beginner,
    medium: row.medium,
    advanced: row.advanced,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

const normaliseBangla = (value: string) => value.trim().replace(/\s+/g, " ");

/** Asks AI for the three English versions. Nothing is saved until the student chooses to. */
export function translateBangla(bangla: string): Promise<GeneratedTranslation> {
  return generateTranslation(normaliseBangla(bangla));
}

/** Saves a translation. Saving the same Bangla text again refreshes its English versions. */
export async function saveTranslation(input: SaveTranslationInput): Promise<SavedTranslation> {
  const rows = await query<TranslationRow>(
    `INSERT INTO translations (bangla, beginner, medium, advanced)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (lower(bangla)) DO UPDATE
       SET beginner = EXCLUDED.beginner, medium = EXCLUDED.medium, advanced = EXCLUDED.advanced
     RETURNING ${COLUMNS}`,
    [normaliseBangla(input.bangla), input.beginner, input.medium, input.advanced],
  );
  return toSaved(rows[0]);
}

export async function listTranslations(): Promise<SavedTranslation[]> {
  const rows = await query<TranslationRow>(`SELECT ${COLUMNS} FROM translations ORDER BY created_at DESC, id DESC LIMIT 500`);
  return rows.map(toSaved);
}

export async function deleteTranslation(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>("DELETE FROM translations WHERE id = $1 RETURNING id", [id]);
  return rows.length > 0;
}

/**
 * Picks a random saved Bangla text for the translation test, avoiding the ones used most recently.
 * The model answer is the saved English version for the requested level.
 */
export async function pickSavedForTest(level: StudioLevel): Promise<{ bangla: string; reference: string }> {
  const fresh = await query<TranslationRow>(
    `SELECT ${COLUMNS} FROM translations
     WHERE lower(bangla) NOT IN (SELECT lower(bangla) FROM (SELECT bangla FROM translation_exercises ORDER BY created_at DESC LIMIT 8) r)
     ORDER BY random() LIMIT 1`,
  );
  const rows = fresh.length ? fresh : await query<TranslationRow>(`SELECT ${COLUMNS} FROM translations ORDER BY random() LIMIT 1`);
  const row = rows[0];
  if (!row) {
    throw new ApiError(404, "You have no saved translations yet. Save some on the Translation page first.");
  }
  return { bangla: row.bangla, reference: row[level] };
}

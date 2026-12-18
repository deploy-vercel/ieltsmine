import { query } from "../db/client";
import { checkTranslation, generateTranslationExercise } from "../ai/translation-coach";
import { ApiError } from "../errors";
import { pickSavedForTest } from "../translation/service";
import type { SaveWritingInput } from "../validation/schemas";
import type { StudioLevel } from "@/types/translation";
import type {
  SavedWriting,
  TranslationExercise,
  TranslationLevel,
  TranslationResult,
  WritingMistake,
  WritingSource,
  WritingUpgrade,
} from "@/types/writing";

interface WritingRow {
  id: number;
  source: WritingSource;
  original: string;
  corrected: string;
  bangla: string;
  advanced: string;
  advanced_bangla: string;
  mistakes: WritingMistake[] | string;
  upgrades: WritingUpgrade[] | string;
  created_at: string | Date;
}

/** Test difficulty -> which saved English version is the model answer. */
const STUDIO_LEVEL: Record<TranslationLevel, StudioLevel> = { easy: "beginner", medium: "medium", hard: "advanced" };

const COLUMNS = "id, source, original, corrected, bangla, advanced, advanced_bangla, mistakes, upgrades, created_at";

function parseJson<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function toSaved(row: WritingRow): SavedWriting {
  return {
    id: Number(row.id),
    source: row.source,
    original: row.original,
    corrected: row.corrected,
    bangla: row.bangla,
    advanced: row.advanced,
    advancedBangla: row.advanced_bangla,
    mistakes: parseJson(row.mistakes) ?? [],
    upgrades: parseJson(row.upgrades) ?? [],
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function saveWriting(input: SaveWritingInput): Promise<SavedWriting> {
  const rows = await query<WritingRow>(
    `INSERT INTO writing_entries (source, original, corrected, bangla, advanced, advanced_bangla, mistakes, upgrades)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb)
     RETURNING ${COLUMNS}`,
    [
      input.source,
      input.original,
      input.corrected,
      input.bangla,
      input.advanced,
      input.advancedBangla,
      JSON.stringify(input.mistakes),
      JSON.stringify(input.upgrades),
    ],
  );
  return toSaved(rows[0]);
}

export async function listWriting(): Promise<SavedWriting[]> {
  const rows = await query<WritingRow>(`SELECT ${COLUMNS} FROM writing_entries ORDER BY created_at DESC, id DESC LIMIT 200`);
  return rows.map(toSaved);
}

export async function deleteWriting(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>("DELETE FROM writing_entries WHERE id = $1 RETURNING id", [id]);
  return rows.length > 0;
}

/** Creates a new Bangla sentence to translate. The model answer is stored server-side only. */
export async function createExercise(
  level: TranslationLevel,
  topic: string,
  source: "ai" | "saved" = "ai",
): Promise<TranslationExercise> {
  let generated: { bangla: string; reference: string };
  if (source === "saved") {
    generated = await pickSavedForTest(STUDIO_LEVEL[level]);
  } else {
    const recent = await query<{ bangla: string }>("SELECT bangla FROM translation_exercises ORDER BY created_at DESC LIMIT 8");
    generated = await generateTranslationExercise(
      level,
      topic,
      recent.map((r) => r.bangla),
    );
  }
  const rows = await query<{ id: string }>(
    "INSERT INTO translation_exercises (bangla, reference, level) VALUES ($1, $2, $3) RETURNING id",
    [generated.bangla, generated.reference, level],
  );
  return { id: rows[0].id, bangla: generated.bangla, level };
}

/** Grades the student's translation, then reveals the model answer. */
export async function gradeExercise(id: string, answer: string): Promise<TranslationResult> {
  const rows = await query<{ bangla: string; reference: string }>(
    "SELECT bangla, reference FROM translation_exercises WHERE id = $1",
    [id],
  );
  const exercise = rows[0];
  if (!exercise) throw new ApiError(404, "This exercise was not found. Please start a new one.");

  const analysis = await checkTranslation({ bangla: exercise.bangla, reference: exercise.reference, answer });
  return { analysis, answer, reference: exercise.reference, bangla: exercise.bangla };
}

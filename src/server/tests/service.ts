import { query } from "../db/client";
import { ApiError } from "../errors";
import type { CreateTestInput } from "../validation/schemas";
import type { AiExplanation, AnswerMap, PublicQuestion, TestResult, TestSessionPublic } from "@/types/test";
import { generateQuestions, MIN_POOL_SIZE } from "./generator";
import { gradeTest } from "./grader";
import type { StoredQuestion } from "./types";
import { getAllVocabulary } from "../vocabulary/repository";
import { getSavedSentences } from "../word-lab/service";
import type { SavedSentence } from "./sentence-questions";

/** Sentences saved in Word Lab. A problem here must never stop a normal vocabulary test. */
async function loadSavedSentences(): Promise<SavedSentence[]> {
  try {
    return await getSavedSentences();
  } catch (error) {
    console.error("[tests] could not load saved sentences:", error instanceof Error ? error.message : error);
    return [];
  }
}

interface SessionRow {
  id: string;
  question_count: number;
  duration_seconds: number;
  questions: StoredQuestion[];
  started_at: string | Date;
  submitted_at: string | Date | null;
  answers: AnswerMap | null;
  result: TestResult | null;
  ai_explanations: Record<string, AiExplanation> | null;
}

const SESSION_COLUMNS =
  "id, question_count, duration_seconds, questions, started_at, submitted_at, answers, result, ai_explanations";

/** Removes every answer/explanation – this is the only shape that may reach the browser. */
export function toPublicQuestion(q: StoredQuestion): PublicQuestion {
  switch (q.type) {
    case "fill_blank":
      return { id: q.id, type: q.type, prompt: q.prompt, pattern: q.pattern, length: q.length, clues: q.clues };
    case "match":
      return { id: q.id, type: q.type, prompt: q.prompt, words: q.pairs.map((p) => p.word), meanings: q.meanings };
    default:
      return {
        id: q.id,
        type: q.type,
        prompt: q.prompt,
        word: q.word,
        options: q.options,
        ...(q.hint ? { hint: q.hint } : {}),
      };
  }
}

async function loadSession(id: string): Promise<SessionRow> {
  const rows = await query<SessionRow>(`SELECT ${SESSION_COLUMNS} FROM test_sessions WHERE id = $1`, [id]);
  if (!rows[0]) throw new ApiError(404, "This test could not be found. It may have expired.");
  return rows[0];
}

function remainingSeconds(row: SessionRow): number {
  const elapsed = (Date.now() - new Date(row.started_at).getTime()) / 1000;
  return Math.max(0, Math.round(row.duration_seconds - elapsed));
}

export async function createTest(input: CreateTestInput): Promise<TestSessionPublic> {
  const pool = await getAllVocabulary();
  if (pool.length < MIN_POOL_SIZE) {
    throw new ApiError(
      409,
      `At least ${MIN_POOL_SIZE} vocabulary words are needed to build a test. Run \`npm run db:setup\` to import vocabulary.txt.`,
    );
  }

  const questions = generateQuestions(pool, input.questionCount, await loadSavedSentences());
  if (questions.length === 0) throw new ApiError(500, "Could not generate a test. Please try again.");

  const durationSeconds = input.durationMinutes * 60;
  const rows = await query<{ id: string }>(
    `INSERT INTO test_sessions (question_count, duration_seconds, questions)
     VALUES ($1, $2, $3::jsonb) RETURNING id`,
    [questions.length, durationSeconds, JSON.stringify(questions)],
  );

  return {
    id: rows[0].id,
    questions: questions.map(toPublicQuestion),
    durationSeconds,
    remainingSeconds: durationSeconds,
    submitted: false,
  };
}

export async function getTest(id: string): Promise<TestSessionPublic> {
  const row = await loadSession(id);
  return {
    id: row.id,
    questions: row.questions.map(toPublicQuestion),
    durationSeconds: row.duration_seconds,
    remainingSeconds: row.submitted_at ? 0 : remainingSeconds(row),
    submitted: row.submitted_at !== null,
  };
}

/**
 * Grades once on the server. Re-submitting returns the stored result so scores cannot be changed later.
 * Time taken is measured by the server clock and capped to the allowed duration.
 */
export async function submitTest(id: string, answers: AnswerMap): Promise<TestResult> {
  const row = await loadSession(id);
  if (row.submitted_at && row.result) return row.result;

  const elapsed = Math.round((Date.now() - new Date(row.started_at).getTime()) / 1000);
  const timeTaken = Math.min(Math.max(elapsed, 0), row.duration_seconds);
  const result = gradeTest({
    sessionId: row.id,
    questions: row.questions,
    answers,
    timeTakenSeconds: timeTaken,
    durationSeconds: row.duration_seconds,
  });

  // `submitted_at IS NULL` guard makes the write race-safe: the first submit wins.
  const updated = await query<{ id: string }>(
    `UPDATE test_sessions
        SET submitted_at = now(), answers = $2::jsonb, result = $3::jsonb
      WHERE id = $1 AND submitted_at IS NULL
      RETURNING id`,
    [id, JSON.stringify(answers), JSON.stringify(result)],
  );
  if (updated.length === 0) {
    const fresh = await loadSession(id);
    if (fresh.result) return fresh.result;
  }
  return result;
}

export async function getResult(id: string): Promise<TestResult | null> {
  const row = await loadSession(id);
  return row.result;
}

export async function getStoredAiExplanations(id: string): Promise<Record<string, AiExplanation> | null> {
  const row = await loadSession(id);
  return row.ai_explanations;
}

export async function saveAiExplanations(id: string, explanations: Record<string, AiExplanation>): Promise<void> {
  await query("UPDATE test_sessions SET ai_explanations = $2::jsonb WHERE id = $1", [id, JSON.stringify(explanations)]);
}

/** Resolves the stored question for a review item (used to give the AI accurate context). */
export async function getStoredQuestions(id: string): Promise<StoredQuestion[]> {
  return (await loadSession(id)).questions;
}

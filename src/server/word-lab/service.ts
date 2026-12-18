import { query } from "../db/client";
import { generateWordLabEntry } from "../ai/word-lab-generator";
import { ApiError } from "../errors";
import type { SavedSentence } from "../tests/sentence-questions";
import type { AddWordLabResult, WordLabEntry, WordSentence } from "@/types/word-lab";

interface WordLabRow {
  id: number;
  word: string;
  meaning: string;
  sentences: WordSentence[] | string | null;
  created_at: string | Date;
}

const COLUMNS = "id, word, meaning, sentences, created_at";

function toEntry(row: WordLabRow): WordLabEntry {
  const sentences = typeof row.sentences === "string" ? (JSON.parse(row.sentences) as WordSentence[]) : (row.sentences ?? []);
  return {
    id: Number(row.id),
    word: row.word,
    meaning: row.meaning,
    sentences,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function listWordLab(search?: string): Promise<WordLabEntry[]> {
  const q = search?.trim();
  if (q) {
    const rows = await query<WordLabRow>(
      `SELECT ${COLUMNS} FROM word_lab
       WHERE word ILIKE $1 OR meaning ILIKE $1 OR sentences::text ILIKE $1
       ORDER BY created_at DESC, id DESC LIMIT 500`,
      [`%${escapeLike(q)}%`],
    );
    return rows.map(toEntry);
  }
  const rows = await query<WordLabRow>(`SELECT ${COLUMNS} FROM word_lab ORDER BY created_at DESC, id DESC LIMIT 500`);
  return rows.map(toEntry);
}

async function findWordLab(word: string): Promise<WordLabEntry | null> {
  const rows = await query<WordLabRow>(`SELECT ${COLUMNS} FROM word_lab WHERE lower(word) = lower($1) LIMIT 1`, [word]);
  return rows[0] ? toEntry(rows[0]) : null;
}

/** Looks a word up with AI (meaning + 3 IELTS sentences with Bangla) and saves it. Existing words are returned as-is. */
export async function addWordLab(rawWord: string): Promise<AddWordLabResult> {
  const word = rawWord.trim().replace(/\s+/g, " ").toLowerCase();

  const existing = await findWordLab(word);
  if (existing) return { entry: existing, created: false };

  const generated = await generateWordLabEntry(word);
  const rows = await query<WordLabRow>(
    `INSERT INTO word_lab (word, meaning, sentences)
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (lower(word)) DO NOTHING
     RETURNING ${COLUMNS}`,
    [generated.word, generated.meaning, JSON.stringify(generated.sentences)],
  );
  if (rows[0]) return { entry: toEntry(rows[0]), created: true };

  const raced = await findWordLab(word);
  if (raced) return { entry: raced, created: false };
  throw new ApiError(500, "Could not save the word. Please try again.");
}

/** Every saved Word Lab sentence, flattened, so tests can turn them into questions. */
export async function getSavedSentences(): Promise<SavedSentence[]> {
  const rows = await query<WordLabRow>(`SELECT ${COLUMNS} FROM word_lab`);
  return rows.flatMap((row) => {
    const entry = toEntry(row);
    return entry.sentences.map((s) => ({ word: entry.word, meaning: entry.meaning, english: s.english, bangla: s.bangla }));
  });
}

export async function deleteWordLab(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>("DELETE FROM word_lab WHERE id = $1 RETURNING id", [id]);
  return rows.length > 0;
}

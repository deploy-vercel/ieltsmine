import { query } from "../db/client";
import type { VocabularyQuery } from "../validation/schemas";
import type { LetterCount, VocabularyEntry, VocabularyPage } from "@/types/vocabulary";

interface VocabularyRow {
  id: number;
  word: string;
  synonyms: string[] | null;
  antonyms: string[] | null;
  meaning: string;
  created_at: string | Date;
}

const COLUMNS = "id, word, synonyms, antonyms, meaning, created_at";

function toEntry(row: VocabularyRow): VocabularyEntry {
  return {
    id: Number(row.id),
    word: row.word,
    synonyms: row.synonyms ?? [],
    antonyms: row.antonyms ?? [],
    meaning: row.meaning,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

/** Escapes % _ \ so user text is matched literally inside LIKE patterns. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function listVocabulary(input: VocabularyQuery): Promise<VocabularyPage> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  const search = input.q?.trim();
  if (search) {
    params.push(`%${escapeLike(search)}%`);
    const p = `$${params.length}`;
    conditions.push(
      `(word ILIKE ${p} OR meaning ILIKE ${p}
        OR EXISTS (SELECT 1 FROM unnest(synonyms) s WHERE s ILIKE ${p})
        OR EXISTS (SELECT 1 FROM unnest(antonyms) a WHERE a ILIKE ${p}))`,
    );
  }
  if (input.letter) {
    params.push(`${escapeLike(input.letter.toLowerCase())}%`);
    conditions.push(`lower(word) LIKE $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const offset = (input.page - 1) * input.pageSize;

  const [rows, totals] = await Promise.all([
    query<VocabularyRow>(
      `SELECT ${COLUMNS} FROM vocabulary ${where}
       ORDER BY lower(word), id
       LIMIT ${Number(input.pageSize)} OFFSET ${Number(offset)}`,
      params,
    ),
    query<{ total: number }>(`SELECT count(*)::int AS total FROM vocabulary ${where}`, params),
  ]);

  const total = Number(totals[0]?.total ?? 0);
  return {
    items: rows.map(toEntry),
    total,
    page: input.page,
    pageSize: input.pageSize,
    hasMore: offset + rows.length < total,
  };
}

export async function getLetterCounts(): Promise<LetterCount[]> {
  const rows = await query<{ letter: string; count: number }>(
    `SELECT upper(left(word, 1)) AS letter, count(*)::int AS count
       FROM vocabulary GROUP BY 1 ORDER BY 1`,
  );
  return rows.map((r) => ({ letter: r.letter, count: Number(r.count) }));
}

export async function countVocabulary(): Promise<number> {
  const rows = await query<{ total: number }>("SELECT count(*)::int AS total FROM vocabulary");
  return Number(rows[0]?.total ?? 0);
}

export async function getRandomVocabulary(limit: number): Promise<VocabularyEntry[]> {
  const rows = await query<VocabularyRow>(
    `SELECT ${COLUMNS} FROM vocabulary ORDER BY random() LIMIT ${Number(limit)}`,
  );
  return rows.map(toEntry);
}

/** Entire pool – used to build tests (distractors must come from other words). */
export async function getAllVocabulary(): Promise<VocabularyEntry[]> {
  const rows = await query<VocabularyRow>(`SELECT ${COLUMNS} FROM vocabulary ORDER BY id`);
  return rows.map(toEntry);
}

export async function findById(id: number): Promise<VocabularyEntry | null> {
  const rows = await query<VocabularyRow>(`SELECT ${COLUMNS} FROM vocabulary WHERE id = $1 LIMIT 1`, [id]);
  return rows[0] ? toEntry(rows[0]) : null;
}

export async function findByWord(word: string): Promise<VocabularyEntry | null> {
  const rows = await query<VocabularyRow>(`SELECT ${COLUMNS} FROM vocabulary WHERE lower(word) = lower($1) LIMIT 1`, [word]);
  return rows[0] ? toEntry(rows[0]) : null;
}

/** Inserts a word; returns null if it already exists (case-insensitive) – race-safe via the unique index. */
export async function insertVocabulary(entry: {
  word: string;
  meaning: string;
  synonyms: string[];
  antonyms: string[];
}): Promise<VocabularyEntry | null> {
  const rows = await query<VocabularyRow>(
    `INSERT INTO vocabulary (word, synonyms, antonyms, meaning)
     VALUES ($1, $2::text[], $3::text[], $4)
     ON CONFLICT (lower(word)) DO NOTHING
     RETURNING ${COLUMNS}`,
    [entry.word, entry.synonyms, entry.antonyms, entry.meaning],
  );
  return rows[0] ? toEntry(rows[0]) : null;
}

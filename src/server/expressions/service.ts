import { shuffle } from "@/lib/random";
import type { ExpressionAnswerResult, ExpressionEntry, ExpressionKind, ExpressionQuestion } from "@/types/expression";
import { query } from "../db/client";
import { ApiError } from "../errors";
import { EXPRESSION_SEEDS } from "./data";

interface ExpressionRow {
  id: number;
  kind: ExpressionKind;
  position: number;
  category: string;
  category_bn: string;
  phrase: string;
  meaning: string;
  example: string;
  image: string;
}

const COLUMNS = "id, kind, position, category, category_bn, phrase, meaning, example, image";
const OPTION_COUNT = 4;

function toEntry(row: ExpressionRow): ExpressionEntry {
  return {
    id: Number(row.id),
    kind: row.kind,
    position: Number(row.position),
    category: row.category,
    categoryBn: row.category_bn,
    phrase: row.phrase,
    meaning: row.meaning,
    example: row.example,
    image: row.image,
  };
}

export async function listExpressions(kind?: ExpressionKind): Promise<ExpressionEntry[]> {
  const rows = kind
    ? await query<ExpressionRow>(`SELECT ${COLUMNS} FROM expressions WHERE kind = $1 ORDER BY position`, [kind])
    : await query<ExpressionRow>(`SELECT ${COLUMNS} FROM expressions ORDER BY kind, position`);
  return rows.map(toEntry);
}

export async function getExpression(id: number): Promise<ExpressionEntry> {
  const rows = await query<ExpressionRow>(`SELECT ${COLUMNS} FROM expressions WHERE id = $1`, [id]);
  if (!rows[0]) throw new ApiError(404, "Expression not found.");
  return toEntry(rows[0]);
}

export interface ExpressionImportReport {
  total: number;
  inserted: number;
  updated: number;
  unchanged: number;
}

/** Writes every transcribed expression/idiom into the database. Idempotent: re-running never duplicates rows. */
export async function importExpressions(): Promise<ExpressionImportReport> {
  const report: ExpressionImportReport = { total: EXPRESSION_SEEDS.length, inserted: 0, updated: 0, unchanged: 0 };
  for (const seed of EXPRESSION_SEEDS) {
    const rows = await query<{ inserted: boolean; changed: boolean }>(
      `WITH existing AS (
         SELECT id, category, category_bn, phrase, meaning, example, image
         FROM expressions WHERE kind = $1 AND position = $2
       ),
       upserted AS (
         INSERT INTO expressions (kind, position, category, category_bn, phrase, meaning, example, image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (kind, position) DO UPDATE SET
           category = EXCLUDED.category, category_bn = EXCLUDED.category_bn, phrase = EXCLUDED.phrase,
           meaning = EXCLUDED.meaning, example = EXCLUDED.example, image = EXCLUDED.image
         WHERE (expressions.category, expressions.category_bn, expressions.phrase, expressions.meaning, expressions.example, expressions.image)
           IS DISTINCT FROM (EXCLUDED.category, EXCLUDED.category_bn, EXCLUDED.phrase, EXCLUDED.meaning, EXCLUDED.example, EXCLUDED.image)
         RETURNING id
       )
       SELECT (SELECT count(*) FROM existing) = 0 AS inserted, (SELECT count(*) FROM upserted) > 0 AS changed`,
      [seed.kind, seed.position, seed.category, seed.categoryBn, seed.phrase, seed.meaning, seed.example, seed.image],
    );
    const row = rows[0];
    if (row?.inserted) report.inserted++;
    else if (row?.changed) report.updated++;
    else report.unchanged++;
  }
  return report;
}

/**
 * Builds a randomised test: each question shows an English expression and 4 Bangla meanings
 * (1 correct + 3 wrong ones taken from other expressions of the same kind). The correct option is never sent to the browser.
 */
export async function createExpressionQuiz(kind: ExpressionKind | undefined, count: number): Promise<ExpressionQuestion[]> {
  const all = await listExpressions(kind);
  if (all.length < OPTION_COUNT) throw new ApiError(404, "No expressions found yet. Run the import first (npm run db:import:expressions).");

  return shuffle(all)
    .slice(0, Math.min(count, all.length))
    .map((item) => {
      const wrong: string[] = [];
      for (const other of shuffle(all)) {
        if (wrong.length === OPTION_COUNT - 1) break;
        if (other.id === item.id || other.meaning === item.meaning || wrong.includes(other.meaning)) continue;
        wrong.push(other.meaning);
      }
      return {
        id: item.id,
        kind: item.kind,
        phrase: item.phrase,
        category: item.category,
        options: shuffle([item.meaning, ...wrong]),
      };
    });
}

/** Grades one multiple-choice answer against the database (never against anything the browser sent). */
export async function checkExpressionAnswer(id: number, selected: string): Promise<ExpressionAnswerResult> {
  const item = await getExpression(id);
  return { correct: selected.trim() === item.meaning, answer: item.meaning, example: item.example };
}

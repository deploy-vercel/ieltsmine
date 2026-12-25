import { shuffle } from "@/lib/random";
import type { ConnectorAnswerResult, ConnectorEntry, ConnectorQuestion } from "@/types/connector";
import { query } from "../db/client";
import { ApiError } from "../errors";
import { CONNECTOR_SEEDS } from "./data";

interface ConnectorRow {
  id: number;
  position: number;
  category: string;
  category_bn: string;
  connector: string;
  meaning: string;
  example: string;
  image: string;
}

const COLUMNS = "id, position, category, category_bn, connector, meaning, example, image";
const OPTION_COUNT = 4;

function toEntry(row: ConnectorRow): ConnectorEntry {
  return {
    id: Number(row.id),
    position: Number(row.position),
    category: row.category,
    categoryBn: row.category_bn,
    connector: row.connector,
    meaning: row.meaning,
    example: row.example,
    image: row.image,
  };
}

export async function listConnectors(): Promise<ConnectorEntry[]> {
  const rows = await query<ConnectorRow>(`SELECT ${COLUMNS} FROM connectors ORDER BY position`);
  return rows.map(toEntry);
}

export async function getConnector(id: number): Promise<ConnectorEntry> {
  const rows = await query<ConnectorRow>(`SELECT ${COLUMNS} FROM connectors WHERE id = $1`, [id]);
  if (!rows[0]) throw new ApiError(404, "Connector not found.");
  return toEntry(rows[0]);
}

export interface ConnectorImportReport {
  total: number;
  inserted: number;
  updated: number;
  unchanged: number;
}

/** Writes every transcribed connector into the database. Idempotent: re-running never duplicates rows. */
export async function importConnectors(): Promise<ConnectorImportReport> {
  const report: ConnectorImportReport = { total: CONNECTOR_SEEDS.length, inserted: 0, updated: 0, unchanged: 0 };
  for (const seed of CONNECTOR_SEEDS) {
    const rows = await query<{ inserted: boolean; changed: boolean }>(
      `WITH existing AS (
         SELECT id FROM connectors WHERE position = $1
       ),
       upserted AS (
         INSERT INTO connectors (position, category, category_bn, connector, meaning, example, image)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (position) DO UPDATE SET
           category = EXCLUDED.category, category_bn = EXCLUDED.category_bn, connector = EXCLUDED.connector,
           meaning = EXCLUDED.meaning, example = EXCLUDED.example, image = EXCLUDED.image
         WHERE (connectors.category, connectors.category_bn, connectors.connector, connectors.meaning, connectors.example, connectors.image)
           IS DISTINCT FROM (EXCLUDED.category, EXCLUDED.category_bn, EXCLUDED.connector, EXCLUDED.meaning, EXCLUDED.example, EXCLUDED.image)
         RETURNING id
       )
       SELECT (SELECT count(*) FROM existing) = 0 AS inserted, (SELECT count(*) FROM upserted) > 0 AS changed`,
      [seed.position, seed.category, seed.categoryBn, seed.connector, seed.meaning, seed.example, seed.image],
    );
    const row = rows[0];
    if (row?.inserted) report.inserted++;
    else if (row?.changed) report.updated++;
    else report.unchanged++;
  }
  return report;
}

/**
 * Builds a randomised test: each question shows an English connector and 4 Bangla meanings
 * (1 correct + 3 wrong ones taken from other connectors). The correct option is never sent to the browser.
 */
export async function createConnectorQuiz(category: string | undefined, count: number): Promise<ConnectorQuestion[]> {
  const all = await listConnectors();
  const pool = category ? all.filter((c) => c.category === category) : all;
  if (pool.length === 0) throw new ApiError(404, "No connectors found yet. Run the import first (npm run db:import:connectors).");
  if (all.length < OPTION_COUNT) throw new ApiError(404, "Not enough connectors found. Run the import first (npm run db:import:connectors).");

  return shuffle(pool)
    .slice(0, Math.min(count, pool.length))
    .map((item) => {
      const wrong: string[] = [];
      for (const other of shuffle(all)) {
        if (wrong.length === OPTION_COUNT - 1) break;
        if (other.id === item.id || other.meaning === item.meaning || wrong.includes(other.meaning)) continue;
        wrong.push(other.meaning);
      }
      return {
        id: item.id,
        connector: item.connector,
        category: item.category,
        options: shuffle([item.meaning, ...wrong]),
      };
    });
}

/** Grades one multiple-choice answer against the database (never against anything the browser sent). */
export async function checkConnectorAnswer(id: number, selected: string): Promise<ConnectorAnswerResult> {
  const item = await getConnector(id);
  return { correct: selected.trim() === item.meaning, answer: item.meaning, example: item.example };
}

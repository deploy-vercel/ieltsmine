import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { query } from "./client";

const MIGRATIONS_DIR = path.join(process.cwd(), "db", "migrations");
const STATEMENT_BREAK = "--> statement-breakpoint";

export interface MigrationReport {
  applied: string[];
  skipped: string[];
}

/** Applies every unapplied `db/migrations/*.sql` file in name order. Safe to run repeatedly. */
export async function runMigrations(log: (message: string) => void = () => {}): Promise<MigrationReport> {
  await query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name       text PRIMARY KEY,
       applied_at timestamptz NOT NULL DEFAULT now()
     )`,
  );

  const done = new Set((await query<{ name: string }>("SELECT name FROM schema_migrations")).map((r) => r.name));
  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith(".sql")).sort();
  const report: MigrationReport = { applied: [], skipped: [] };

  for (const file of files) {
    if (done.has(file)) {
      report.skipped.push(file);
      continue;
    }
    const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
    const statements = sql
      .split(STATEMENT_BREAK)
      .map((s) => s.trim())
      .filter(Boolean);
    log(`Applying ${file} (${statements.length} statement${statements.length === 1 ? "" : "s"})`);
    for (const statement of statements) {
      await query(statement);
    }
    await query("INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING", [file]);
    report.applied.push(file);
  }
  return report;
}

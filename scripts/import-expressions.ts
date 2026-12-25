import { loadEnv } from "./load-env";
loadEnv();

/**
 * Imports the expressions and idioms transcribed from public/re_expressions_image into Neon.
 * Idempotent: re-running updates changed rows and never duplicates.
 * Usage: npm run db:import:expressions
 */
async function main() {
  const { runMigrations } = await import("../src/server/db/migrate");
  const { importExpressions, listExpressions } = await import("../src/server/expressions/service");

  await runMigrations();
  const report = await importExpressions();
  console.log(
    `Processed ${report.total} items -> inserted ${report.inserted}, updated ${report.updated}, unchanged ${report.unchanged}`,
  );
  const all = await listExpressions();
  const count = (kind: string) => all.filter((e) => e.kind === kind).length;
  console.log(`Rows in database: ${count("expression")} expressions, ${count("idiom")} idioms`);
}

main().catch((error) => {
  console.error("Import failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});

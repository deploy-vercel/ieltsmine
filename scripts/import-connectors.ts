import { loadEnv } from "./load-env";
loadEnv();

/**
 * Imports the 200 connectors transcribed from public/ref_connectors_image into Neon.
 * Idempotent: re-running updates changed rows and never duplicates.
 * Usage: npm run db:import:connectors
 */
async function main() {
  const { runMigrations } = await import("../src/server/db/migrate");
  const { importConnectors, listConnectors } = await import("../src/server/connectors/service");

  await runMigrations();
  const report = await importConnectors();
  console.log(
    `Processed ${report.total} connectors -> inserted ${report.inserted}, updated ${report.updated}, unchanged ${report.unchanged}`,
  );
  console.log(`Rows in database: ${(await listConnectors()).length} connectors`);
}

main().catch((error) => {
  console.error("Import failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});

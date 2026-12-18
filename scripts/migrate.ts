import { loadEnv } from "./load-env";
loadEnv();

async function main() {
  const { runMigrations } = await import("../src/server/db/migrate");
  const report = await runMigrations((message) => console.log(message));
  console.log(`Migrations applied: ${report.applied.length}, already up to date: ${report.skipped.length}`);
}

main().catch((error) => {
  console.error("Migration failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});

import path from "node:path";
import { loadEnv } from "./load-env";
loadEnv();

/**
 * Imports vocabulary.txt into Neon. Idempotent: re-running updates changed rows and never duplicates.
 * Usage: npm run db:import [-- path/to/file.txt]
 */
async function main() {
  const { importVocabularyFile } = await import("../src/server/vocabulary/import");
  const { countVocabulary } = await import("../src/server/vocabulary/repository");

  const file = path.resolve(process.cwd(), process.argv[2] ?? "vocabulary.txt");
  console.log(`Reading ${file}`);
  const report = await importVocabularyFile(file);

  console.log(
    `Parsed ${report.parsed} entries -> inserted ${report.inserted}, updated ${report.updated}, unchanged ${report.unchanged}`,
  );
  for (const issue of report.duplicatesInFile) console.warn(`  duplicate  line ${issue.line}: ${issue.reason}`);
  for (const issue of report.invalid) console.warn(`  skipped    line ${issue.line}: ${issue.reason} -> ${issue.content}`);
  console.log(`Vocabulary rows in database: ${await countVocabulary()}`);
}

main().catch((error) => {
  console.error("Import failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});

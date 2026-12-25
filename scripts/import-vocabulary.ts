import path from "node:path";
import { loadEnv } from "./load-env";
loadEnv();

/**
 * Imports vocabulary.txt into Neon. Idempotent: re-running updates changed rows and never duplicates.
 * Usage: npm run db:import [-- path/to/file.txt] [--skip-existing]
 *   --skip-existing  insert new words only; never modify words that are already stored.
 *   --fill-gaps      insert new words; for stored words only fill EMPTY synonyms/antonyms (meaning is never changed).
 */
async function main() {
  const { importVocabularyFile } = await import("../src/server/vocabulary/import");
  const { countVocabulary } = await import("../src/server/vocabulary/repository");

  const args = process.argv.slice(2);
  const skipExisting = args.includes("--skip-existing");
  const fillGaps = args.includes("--fill-gaps");
  const fileArg = args.find((a) => !a.startsWith("--"));
  const file = path.resolve(process.cwd(), fileArg ?? "vocabulary.txt");
  const mode = fillGaps ? " (fill-gaps mode)" : skipExisting ? " (skip-existing mode)" : "";
  console.log(`Reading ${file}${mode}`);
  const report = await importVocabularyFile(file, { skipExisting, fillGaps });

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

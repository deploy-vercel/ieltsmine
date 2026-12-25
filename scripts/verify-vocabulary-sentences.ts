/**
 * Offline check of the "example sentences" feature against an in-memory Postgres (PGlite).
 *   npx tsx scripts/verify-vocabulary-sentences.ts          -> mocked AI (no key needed)
 *   npx tsx scripts/verify-vocabulary-sentences.ts --live   -> real Groq call, still an in-memory database
 */
import { loadEnv } from "./load-env";
loadEnv();
import { PGlite } from "@electric-sql/pglite";
import { installMockGroq, mock } from "./verify-vocabulary-sentences-mock";

const live = process.argv.includes("--live");
let failures = 0;
function check(name: string, condition: boolean, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
  if (!condition) failures++;
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const statusOf = (error: unknown) => (error as { status?: number }).status ?? 0;

async function main() {
  if (!live) installMockGroq();

  const db = new PGlite();
  const { setQueryExecutor } = await import("../src/server/db/client");
  setQueryExecutor(async (text, params = []) => (await db.query(text, params as unknown[])).rows as Record<string, unknown>[]);
  const { runMigrations } = await import("../src/server/db/migrate");
  await runMigrations();
  const { importVocabularyFile } = await import("../src/server/vocabulary/import");
  await importVocabularyFile("vocabulary.txt");
  await importVocabularyFile("vocabulary-reading2.txt", { skipExisting: true });
  await importVocabularyFile("vocabulary-ielts-synonyms.txt", { fillGaps: true });
  const { findByWord } = await import("../src/server/vocabulary/repository");
  const { getOrCreateVocabularySentences: getOrCreate, getSavedVocabularySentences: getSaved } = await import(
    "../src/server/vocabulary/sentences"
  );
  const { containsWord, splitByWord } = await import("../src/lib/word-match");

  // ---- word matching helper (inflections, phrases) ----
  check("matches base form", containsWord("We must investigate this.", "Investigate"));
  check("matches inflected verb", containsWord("The team investigated the claim.", "Investigate"));
  check("matches -ing form", containsWord("It is accelerating quickly.", "Accelerate"));
  check("matches irregular -is plural", containsWord("Both hypotheses were tested.", "Hypothesis"));
  check("matches phrasal verb", containsWord("Poor diet resulted in illness.", "Result in"));
  check("matches phrase with placeholders", containsWord("Experts attribute the fall to inflation.", "Attribute A to B"));
  check("does not match unrelated text", !containsWord("The weather was lovely.", "Investigate"));
  check(
    "splitByWord highlights the word",
    splitByWord("They investigated it.", "Investigate").some((s) => s.match && s.text === "investigated"),
  );

  const word = await findByWord("analyse");
  if (!word) throw new Error("test word missing");
  check("no sentences saved at first", (await getSaved(word.id)) === null);

  // ---- first request: AI writes and saves ----
  let limited = 0;
  const first = await getOrCreate(word.id, () => void limited++);
  check("first request creates 3 sentences", first.created && first.sentences.length === 3, `${mock.calls} AI call(s)`);
  check("every sentence has English + Bangla", first.sentences.every((s) => s.english && /[\u0980-\u09FF]/.test(s.bangla)));
  check("each sentence contains the word", first.sentences.every((s) => containsWord(s.english, word.word)));
  check("rate-limit hook ran for the AI path", limited === 1);
  const callsAfterFirst = mock.calls;

  // ---- later requests: database only ----
  const second = await getOrCreate(word.id, () => void limited++);
  const third = await getOrCreate(word.id);
  check("second request is served from the database", !second.created && (live || mock.calls === callsAfterFirst), `${mock.calls} AI call(s) total`);
  check("same sentences every time", same(second.sentences, first.sentences) && same(third.sentences, first.sentences));
  check("cached reads are not rate limited", limited === 1);
  const stored = await db.query("SELECT jsonb_array_length(sentences) AS n FROM vocabulary_sentences WHERE vocabulary_id = $1", [word.id]);
  check("exactly one row saved with 3 sentences", stored.rows.length === 1 && Number((stored.rows[0] as { n: number }).n) === 3);

  if (!live) {
    // ---- concurrent first clicks => one AI call ----
    const other = await findByWord("evaluate");
    if (!other) throw new Error("second test word missing");
    mock.mode = "slow";
    const before = mock.calls;
    const [a, b, c] = await Promise.all([getOrCreate(other.id), getOrCreate(other.id), getOrCreate(other.id)]);
    check("3 simultaneous clicks make only 1 AI call", mock.calls - before === 1, `${mock.calls - before} call(s)`);
    check("all simultaneous clicks get identical sentences", same(a.sentences, b.sentences) && same(b.sentences, c.sentences));

    // ---- bad AI output is rejected and nothing is saved ----
    const target = await findByWord("verify");
    if (!target) throw new Error("third test word missing");
    mock.mode = "bad";
    const badBefore = mock.calls;
    let status = 0;
    try {
      await getOrCreate(target.id);
    } catch (error) {
      status = statusOf(error);
    }
    check("unusable AI answer gives a clean 502", status === 502);
    check("it retried once before giving up", mock.calls - badBefore === 2, `${mock.calls - badBefore} calls`);
    check("nothing is saved after a failure", (await getSaved(target.id)) === null);
    mock.mode = "good";
    const recovered = await getOrCreate(target.id);
    check("a later click recovers and saves", recovered.created && recovered.sentences.length === 3);
  }

  let missing = 0;
  try {
    await getOrCreate(99999999);
  } catch (error) {
    missing = statusOf(error);
  }
  check("unknown word id gives 404", missing === 404);

  await db.query("DELETE FROM vocabulary WHERE id = $1", [word.id]);
  const orphan = await db.query("SELECT 1 FROM vocabulary_sentences WHERE vocabulary_id = $1", [word.id]);
  check("sentences are deleted with their word", orphan.rows.length === 0);

  if (live) {
    console.log("\nLive Groq sample for 'analyse':");
    first.sentences.forEach((s, i) => console.log(`  ${i + 1}. ${s.english}\n     ${s.bangla}`));
  }
  console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
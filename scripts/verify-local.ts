/**
 * Offline end-to-end check of the real server code against an in-memory Postgres (PGlite).
 * No Neon credentials needed: npx tsx scripts/verify-local.ts
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

let failures = 0;
function check(name: string, condition: boolean, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
  if (!condition) failures++;
}

type Stored = Array<Record<string, unknown>>;
type Answers = Record<string, string | Record<string, string>>;
type Pair = { word: string; meaning: string };

async function main() {
  const db = new PGlite();
  const { setQueryExecutor } = await import("../src/server/db/client");
  setQueryExecutor(async (text, params = []) => (await db.query(text, params as unknown[])).rows as Record<string, unknown>[]);

  const { runMigrations } = await import("../src/server/db/migrate");
  const { importVocabularyFile } = await import("../src/server/vocabulary/import");
  const { listVocabulary, getLetterCounts, countVocabulary } = await import("../src/server/vocabulary/repository");
  const { vocabularyQuerySchema, createTestSchema } = await import("../src/server/validation/schemas");

  const m1 = await runMigrations();
  const m2 = await runMigrations();
  const migrationCount = readdirSync(path.join(process.cwd(), "db", "migrations")).filter((f) => f.endsWith(".sql")).length;
  check("migrations apply", m1.applied.length === migrationCount, `${m1.applied.length} of ${migrationCount}`);
  check("migrations are idempotent", m2.applied.length === 0 && m2.skipped.length === migrationCount);

  const file = path.resolve(process.cwd(), "vocabulary.txt");
  const first = await importVocabularyFile(file);
  const total = await countVocabulary();
  console.log(`      import: parsed ${first.parsed}, inserted ${first.inserted}, invalid ${first.invalid.length}, dupes ${first.duplicatesInFile.length}`);
  check("import inserts all parsed rows", first.inserted === first.parsed && total === first.parsed, `${total} rows`);
  check("no malformed lines", first.invalid.length === 0);

  const second = await importVocabularyFile(file);
  check("re-import creates no duplicates", (await countVocabulary()) === total && second.inserted === 0, `unchanged ${second.unchanged}`);
  const dupes = await db.query("SELECT lower(word) w, count(*) c FROM vocabulary GROUP BY 1 HAVING count(*) > 1");
  check("no duplicate words in table", dupes.rows.length === 0);

  const amb = (await listVocabulary(vocabularyQuerySchema.parse({ q: "ambivalent" }))).items[0];
  check(
    "ambivalent stored correctly",
    amb?.meaning === "দ্বিধাগ্রস্ত" && amb.synonyms.length === 3 && amb.antonyms.join("|") === "Decided|certain|resolute",
    JSON.stringify(amb?.synonyms),
  );

  const bn = await listVocabulary(vocabularyQuerySchema.parse({ q: "খাত" }));
  check("search by Bengali meaning", bn.items.some((i) => i.word === "sector"));
  const syn = await listVocabulary(vocabularyQuerySchema.parse({ q: "Ship out" }));
  check("search by synonym", syn.items.some((i) => i.word === "export"));
  const injection = await listVocabulary(vocabularyQuerySchema.parse({ q: "'; DROP TABLE vocabulary; --" }));
  check("SQL injection string is inert", injection.total === 0 && (await countVocabulary()) === total);
  const wildcard = await listVocabulary(vocabularyQuerySchema.parse({ q: "%" }));
  check("LIKE wildcards are escaped", wildcard.total === 0, `${wildcard.total}`);
  const letterA = await listVocabulary(vocabularyQuerySchema.parse({ letter: "a" }));
  check("letter filter", letterA.items.length > 0 && letterA.items.every((i) => i.word.toLowerCase().startsWith("a")));
  const names = letterA.items.map((i) => i.word.toLowerCase());
  check("alphabetical order", [...names].sort().join() === names.join());
  const p1 = await listVocabulary(vocabularyQuerySchema.parse({ page: 1, pageSize: 10 }));
  const p2 = await listVocabulary(vocabularyQuerySchema.parse({ page: 2, pageSize: 10 }));
  check("pagination", p1.items.length === 10 && p1.hasMore && !p2.items.some((i) => p1.items.some((j) => j.id === i.id)));
  check("letter counts add up", (await getLetterCounts()).reduce((s, l) => s + l.count, 0) === total);
  check("invalid letter rejected", !vocabularyQuerySchema.safeParse({ letter: "ab" }).success);
  check("invalid test config rejected", !createTestSchema.safeParse({ questionCount: 500, durationMinutes: 0 }).success);

  const { createTest, getTest, submitTest } = await import("../src/server/tests/service");
  const load = async (id: string) =>
    (await db.query<{ questions: Stored }>("SELECT questions FROM test_sessions WHERE id = $1", [id])).rows[0].questions;
  const pairsOf = (q: Record<string, unknown>) => q.pairs as Pair[];
  const correctAnswer = (q: Record<string, unknown>): string | Record<string, string> =>
    q.type === "fill_blank"
      ? String(q.answer).toUpperCase() // grading is case-insensitive
      : q.type === "match"
        ? Object.fromEntries(pairsOf(q).map((p) => [p.word, p.meaning]))
        : (q.correct as string);

  const test = await createTest({ questionCount: 30, durationMinutes: 10 });
  check("test has requested question count", test.questions.length === 30);
  const types = new Set(test.questions.map((q) => q.type));
  check("all five question types appear", types.size === 5, [...types].join(","));
  check("no answers leak to client", !/"correct"|"answer"|whyCorrect|optionNotes|"pairs"/.test(JSON.stringify(test)));
  check(
    "choice questions have 4 unique options",
    test.questions.every((q) => !("options" in q) || (q.options.length === 4 && new Set(q.options).size === 4)),
  );
  const restored = await getTest(test.id);
  check("test can be restored", restored.questions.length === 30 && !restored.submitted && restored.remainingSeconds > 590);

  const perfect: Answers = {};
  for (const q of await load(test.id)) perfect[q.id as string] = correctAnswer(q);
  const perfectResult = await submitTest(test.id, perfect);
  check("perfect answers score 100%", perfectResult.correct === 30 && perfectResult.accuracy === 100 && perfectResult.reviews.length === 0);
  check("re-submit returns the original result", (await submitTest(test.id, {})).correct === 30);

  const test2 = await createTest({ questionCount: 20, durationMinutes: 5 });
  const answers2: Answers = {};
  let expectedWrong = 0;
  let expectedBlank = 0;
  (await load(test2.id)).forEach((q, i) => {
    const id = q.id as string;
    if (i % 3 === 0) {
      expectedBlank++;
    } else if (i % 3 === 1) {
      expectedWrong++;
      if (q.type === "fill_blank") answers2[id] = "zzzz";
      else if (q.type === "match") {
        const pairs = pairsOf(q);
        answers2[id] = Object.fromEntries(pairs.map((p, k) => [p.word, pairs[(k + 1) % pairs.length].meaning]));
      } else answers2[id] = (q.options as string[]).find((o) => o !== q.correct) as string;
    } else answers2[id] = correctAnswer(q);
  });
  const mixed = await submitTest(test2.id, answers2);
  check("unanswered counted", mixed.unanswered === expectedBlank, `${mixed.unanswered}/${expectedBlank}`);
  check("incorrect counted", mixed.incorrect === expectedWrong, `${mixed.incorrect}/${expectedWrong}`);
  check("totals add up", mixed.correct + mixed.incorrect + mixed.unanswered === 20);
  check("reviews cover every miss", mixed.reviews.length === expectedWrong + expectedBlank);
  check(
    "reviews explain wrong answers",
    mixed.reviews.filter((r) => r.status === "incorrect").every((r) => r.whyWrong && r.whyCorrect && r.selectedAnswer && r.correctAnswer),
  );
  const sample = mixed.reviews.find((r) => r.status === "incorrect" && (r.type === "synonym" || r.type === "antonym" || r.type === "meaning"));
  if (sample) console.log(`      sample: "${sample.prompt}" chose "${sample.selectedAnswer}" -> ${sample.whyWrong}`);

  const junk = await createTest({ questionCount: 5, durationMinutes: 1 });
  const junkResult = await submitTest(junk.id, { q1: { x: "y" }, q2: "nonsense", zzz: "x" });
  check("junk answers cannot crash grading", junkResult.totalQuestions === 5);

  console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

/**
 * Offline check of the expressions feature against an in-memory Postgres (PGlite). No Neon / Groq needed.
 * Usage: npx tsx scripts/verify-expressions.ts
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

let failures = 0;
function check(name: string, condition: boolean, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
  if (!condition) failures++;
}

async function main() {
  const db = new PGlite();
  const { setQueryExecutor } = await import("../src/server/db/client");
  setQueryExecutor(async (text, params = []) => (await db.query(text, params as unknown[])).rows as Record<string, unknown>[]);

  const { runMigrations } = await import("../src/server/db/migrate");
  const svc = await import("../src/server/expressions/service");
  const { EXPRESSION_SEEDS } = await import("../src/server/expressions/data");
  const schemas = await import("../src/server/validation/schemas");
  await runMigrations();

  // --- transcribed data ---
  const expr = EXPRESSION_SEEDS.filter((s) => s.kind === "expression");
  const idiom = EXPRESSION_SEEDS.filter((s) => s.kind === "idiom");
  check("70 expressions + 100 idioms transcribed", expr.length === 70 && idiom.length === 100);
  check("positions are 1..N in order", expr.every((s, i) => s.position === i + 1) && idiom.every((s, i) => s.position === i + 1));
  check("every row has a Bangla meaning", EXPRESSION_SEEDS.every((s) => /[\u0980-\u09FF]/.test(s.meaning)));
  check("no replacement characters", EXPRESSION_SEEDS.every((s) => !JSON.stringify(s).includes("\uFFFD")));
  check("no empty fields", EXPRESSION_SEEDS.every((s) => s.phrase && s.meaning && s.example && s.category && s.categoryBn));
  const images = new Set(EXPRESSION_SEEDS.map((s) => s.image));
  check("all 12 source images referenced and present", images.size === 12 && [...images].every((i) => existsSync(path.join(process.cwd(), "public", i))));
  check("first / last expression", expr[0].phrase === "From my perspective" && expr[69].phrase === "Put mechanisms in place");
  check("first / last idiom", idiom[0].phrase === "Over the moon" && idiom[99].phrase === "Count one's blessings");
  check(
    "image mapping spot-checks",
    expr[6].image.endsWith("/1.jpg") && expr[7].image.endsWith("/2.jpg") && expr[69].image.endsWith("/7.jpg") &&
      idiom[0].image.endsWith("/8.jpg") && idiom[40].image.endsWith("/9.jpg") && idiom[99].image.endsWith("/12.jpg"),
  );

  // --- import ---
  const first = await svc.importExpressions();
  check("first import inserts everything", first.inserted === 170 && first.updated === 0, JSON.stringify(first));
  const second = await svc.importExpressions();
  check("second import changes nothing", second.inserted === 0 && second.updated === 0 && second.unchanged === 170, JSON.stringify(second));
  check("no duplicate rows", (await db.query("SELECT 1 FROM expressions GROUP BY kind, position HAVING count(*) > 1")).rows.length === 0);
  await db.query("UPDATE expressions SET meaning = 'changed' WHERE kind = 'idiom' AND position = 1");
  const third = await svc.importExpressions();
  check("import repairs a changed row", third.updated === 1 && third.unchanged === 169, JSON.stringify(third));
  const idioms = await svc.listExpressions("idiom");
  check("list returns 170 total / 100 idioms, sorted", (await svc.listExpressions()).length === 170 && idioms.length === 100 && idioms.every((s, i) => s.position === i + 1));

  // --- quiz + grading ---
  const quiz = await svc.createExpressionQuiz("expression", 10);
  const rows = await Promise.all(quiz.map((q) => svc.getExpression(q.id)));
  check("quiz has 10 unique questions with 4 unique options", quiz.length === 10 && new Set(quiz.map((q) => q.id)).size === 10 && quiz.every((q) => q.options.length === 4 && new Set(q.options).size === 4));
  check("quiz never leaks the answer", quiz.every((q) => !("answer" in q) && !("meaning" in q)));
  check("correct meaning is among the options", quiz.every((q, i) => q.options.includes(rows[i].meaning)));
  check("idiom quiz of 50 works", (await svc.createExpressionQuiz("idiom", 50)).length === 50);
  const truth = rows[0].meaning;
  const right = await svc.checkExpressionAnswer(quiz[0].id, truth);
  check("correct answer graded correct", right.correct && right.answer === truth);
  const wrong = await svc.checkExpressionAnswer(quiz[0].id, quiz[0].options.find((o) => o !== truth)!);
  check("wrong answer graded wrong and reveals the answer", !wrong.correct && wrong.answer === truth);
  check("unknown id gives an error", await svc.checkExpressionAnswer(999999, "x").then(() => false, () => true));

  // --- validation ---
  check("quiz count / kind validated", !schemas.expressionQuizSchema.safeParse({ count: 500 }).success && !schemas.expressionQuizSchema.safeParse({ kind: "x" }).success && schemas.expressionQuizSchema.parse({}).count === 10);
  check("sentence validated", !schemas.expressionSentenceSchema.safeParse({ id: 1, sentence: "hi" }).success && schemas.expressionSentenceSchema.safeParse({ id: 1, sentence: "He was over the moon." }).success);
  check("answer needs a selection", !schemas.expressionAnswerSchema.safeParse({ id: 1, selected: "  " }).success);

  console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

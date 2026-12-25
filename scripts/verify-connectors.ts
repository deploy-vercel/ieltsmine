/**
 * Offline check of the connectors feature against an in-memory Postgres (PGlite). No Neon / Groq needed.
 * Usage: npx tsx scripts/verify-connectors.ts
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
  const svc = await import("../src/server/connectors/service");
  const { CONNECTOR_SEEDS } = await import("../src/server/connectors/data");
  const schemas = await import("../src/server/validation/schemas");
  await runMigrations();

  check("200 connectors transcribed", CONNECTOR_SEEDS.length === 200);
  check("positions are 1..200 in order", CONNECTOR_SEEDS.every((s, i) => s.position === i + 1));
  check("every row has a Bangla meaning", CONNECTOR_SEEDS.every((s) => /[\u0980-\u09FF]/.test(s.meaning)));
  check("no replacement characters", CONNECTOR_SEEDS.every((s) => !JSON.stringify(s).includes("\uFFFD")));
  check("no empty fields", CONNECTOR_SEEDS.every((s) => s.connector && s.meaning && s.example && s.category && s.categoryBn));
  const categories = new Set(CONNECTOR_SEEDS.map((s) => s.category));
  check("10 categories of 20", categories.size === 10 && [...categories].every((c) => CONNECTOR_SEEDS.filter((s) => s.category === c).length === 20));
  const images = new Set(CONNECTOR_SEEDS.map((s) => s.image));
  check("all 17 source images referenced and present", images.size === 17 && [...images].every((i) => existsSync(path.join(process.cwd(), "public", i))));
  check("first / last connector", CONNECTOR_SEEDS[0].connector === "Furthermore" && CONNECTOR_SEEDS[199].connector === "As a wrap-up");
  const img = (n: number) => CONNECTOR_SEEDS[n - 1].image.split("/").pop();
  const expected: Array<[number, string]> = [
    [9, "1.jpg"], [10, "2.jpg"], [21, "2.jpg"], [22, "3.jpg"], [47, "4.jpg"], [48, "5.jpg"], [73, "6.jpg"], [74, "7.jpg"],
    [97, "8.jpg"], [98, "9.jpg"], [120, "10.jpg"], [121, "11.jpg"], [133, "11.jpg"], [134, "12.jpg"], [157, "13.jpg"],
    [158, "14.jpg"], [168, "14.jpg"], [169, "15.jpg"], [193, "16.jpg"], [194, "17.jpg"],
  ];
  check("image mapping spot-checks", expected.every(([n, file]) => img(n) === file));
  const cat = (n: number) => CONNECTOR_SEEDS[n - 1].category;
  check("category spot-checks", cat(20) === "Adding Information" && cat(21) === "Contrast & Opposition" && cat(200) === "Concluding & Summarizing");

  const first = await svc.importConnectors();
  check("first import inserts everything", first.inserted === 200 && first.updated === 0, JSON.stringify(first));
  const second = await svc.importConnectors();
  check("second import changes nothing", second.inserted === 0 && second.updated === 0 && second.unchanged === 200, JSON.stringify(second));
  check("no duplicate rows", (await db.query("SELECT 1 FROM connectors GROUP BY position HAVING count(*) > 1")).rows.length === 0);
  await db.query("UPDATE connectors SET meaning = 'changed' WHERE position = 1");
  const third = await svc.importConnectors();
  check("import repairs a changed row", third.updated === 1 && third.unchanged === 199, JSON.stringify(third));
  const all = await svc.listConnectors();
  check("list returns 200 sorted", all.length === 200 && all.every((s, i) => s.position === i + 1));

  await part2(svc, schemas);
}

async function part2(
  svc: typeof import("../src/server/connectors/service"),
  schemas: typeof import("../src/server/validation/schemas"),
) {
  const quiz = await svc.createConnectorQuiz(undefined, 10);
  const rows = await Promise.all(quiz.map((q) => svc.getConnector(q.id)));
  check("quiz has 10 unique questions with 4 unique options", quiz.length === 10 && new Set(quiz.map((q) => q.id)).size === 10 && quiz.every((q) => q.options.length === 4 && new Set(q.options).size === 4));
  check("quiz never leaks the answer", quiz.every((q) => !("answer" in q) && !("meaning" in q)));
  check("correct meaning is among the options", quiz.every((q, i) => q.options.includes(rows[i].meaning)));
  const scoped = await svc.createConnectorQuiz("Giving Examples", 50);
  check("category quiz only uses that category (20 max)", scoped.length === 20 && scoped.every((q) => q.category === "Giving Examples"));
  check("unknown category gives an error", await svc.createConnectorQuiz("Nope", 5).then(() => false, () => true));
  const truth = rows[0].meaning;
  const right = await svc.checkConnectorAnswer(quiz[0].id, truth);
  check("correct answer graded correct", right.correct && right.answer === truth);
  const wrong = await svc.checkConnectorAnswer(quiz[0].id, quiz[0].options.find((o) => o !== truth)!);
  check("wrong answer graded wrong and reveals the answer", !wrong.correct && wrong.answer === truth);
  check("unknown id gives an error", await svc.checkConnectorAnswer(999999, "x").then(() => false, () => true));

  check("quiz count validated", !schemas.connectorQuizSchema.safeParse({ count: 500 }).success && schemas.connectorQuizSchema.parse({}).count === 10);
  check("sentence validated", !schemas.connectorSentenceSchema.safeParse({ id: 1, sentence: "hi" }).success && schemas.connectorSentenceSchema.safeParse({ id: 1, sentence: "However, it failed." }).success);
  check("answer needs a selection", !schemas.connectorAnswerSchema.safeParse({ id: 1, selected: "  " }).success);

  console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

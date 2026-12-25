/**
 * Offline check of the AI sentence checker: Groq is replaced by a stub, so no API key or network is needed.
 * Usage: npx tsx scripts/verify-expression-ai.ts
 */
process.env.GROQ_API_KEY = "test-key";

let failures = 0;
function check(name: string, condition: boolean, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
  if (!condition) failures++;
}

const entry = {
  id: 1,
  kind: "idiom" as const,
  position: 1,
  category: "Feelings & Emotions",
  categoryBn: "অনুভূতি ও আবেগ",
  phrase: "Over the moon",
  meaning: "খুবই আনন্দিত",
  example: "I was over the moon when I passed the exam.",
  image: "/re_expressions_image/8.jpg",
};

function stubGroq(payload: unknown, status = 200) {
  let captured = "";
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    captured = String(init?.body ?? "");
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(payload) } }] }), { status });
  }) as typeof fetch;
  return () => captured;
}

async function main() {
  const { checkExpressionSentence } = await import("../src/server/ai/expression-coach");
  const sentence = "Yesterday I am over the moon because i pass the exam.";

  const body = stubGroq({
    mistakes: [
      { wrong: "I am", correct: "I was", type: "Tense", explanation: "Yesterday needs the past tense.", explanation_bn: "গতকাল তাই অতীত কাল হবে।" },
      { wrong: "i pass", correct: "I passed", type: "Tense", explanation: "Use past tense and capital I.", explanation_bn: "অতীত কাল ব্যবহার করুন।" },
      { wrong: "THIS TEXT IS NOT IN THE SENTENCE", correct: "x", type: "Grammar", explanation: "", explanation_bn: "" },
    ],
    corrected: "Yesterday I was over the moon because I passed the exam.",
    bangla: "গতকাল আমি খুব আনন্দিত ছিলাম কারণ আমি পরীক্ষায় পাস করেছি।",
    advanced: "I was ecstatic, truly over the moon, after passing the exam.",
    advanced_bangla: "পরীক্ষায় পাস করে আমি আনন্দে আত্মহারা ছিলাম।",
    upgrades: [{ phrase: "ecstatic", meaning: "অত্যন্ত খুশি" }],
    tip: "Match the tense to the time word.",
    uses_expression: true,
    expression_feedback: "Good use of the idiom.",
    expression_feedback_bn: "ইডিয়মটি সঠিকভাবে ব্যবহার হয়েছে।",
  });

  const result = await checkExpressionSentence(entry, sentence);
  const sent = JSON.parse(body());
  check("prompt names the expression and its meaning", sent.messages[0].content.includes("Over the moon") && sent.messages[0].content.includes("খুবই আনন্দিত"));
  check("student sentence is sent as data", sent.messages[1].content.includes("student_sentence"));
  check("original sentence is returned", result.original === sentence);
  check("invented mistake is dropped, real ones kept", result.analysis.mistakes.length === 2, result.analysis.mistakes.map((m) => m.wrong).join(" | "));
  check("mistakes carry correction + type", result.analysis.mistakes[0].correct === "I was" && result.analysis.mistakes[0].type === "Tense");
  check("corrected sentence returned", result.analysis.corrected.startsWith("Yesterday I was over the moon"));
  check("Bangla translation kept", /[\u0980-\u09FF]/.test(result.analysis.bangla));
  check("expression usage fields returned", result.usesExpression && result.expressionFeedback === "Good use of the idiom." && /[\u0980-\u09FF]/.test(result.expressionFeedbackBn));
  check("sentence is not flagged correct", !result.analysis.isCorrect);

  stubGroq({ mistakes: [], corrected: "He was over the moon.", uses_expression: true });
  const perfect = await checkExpressionSentence(entry, "He was over the moon.");
  check("correct sentence has no mistakes and is flagged correct", perfect.analysis.mistakes.length === 0 && perfect.analysis.isCorrect);

  stubGroq({ mistakes: [], corrected: "I was very happy.", uses_expression: false, expression_feedback: "You did not use the idiom." });
  const missing = await checkExpressionSentence(entry, "I was very happy.");
  check("missing expression is reported", !missing.usesExpression && missing.expressionFeedback.includes("did not use"));

  stubGroq({ nonsense: true });
  check("unusable AI answer gives a clean error", await checkExpressionSentence(entry, sentence).then(() => false, (e: Error) => /AI/.test(e.message)));

  stubGroq({}, 500);
  check("Groq HTTP error gives a clean error", await checkExpressionSentence(entry, sentence).then(() => false, (e: Error) => /unavailable/.test(e.message)));

  stubGroq({}, 401);
  check("invalid API key gives a clear message", await checkExpressionSentence(entry, sentence).then(() => false, (e: Error) => /GROQ_API_KEY/.test(e.message)));

  console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

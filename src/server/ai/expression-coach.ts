import { z } from "zod";
import type { ExpressionEntry, ExpressionSentenceResult } from "@/types/expression";
import { groqChatJson } from "./groq-client";
import { ANALYSIS_SHAPE, BENGALI, RULES, clean, normaliseAnalysis } from "./writing-coach";

const extraSchema = z.object({
  uses_expression: z.boolean().default(false),
  expression_feedback: z.string().default(""),
  expression_feedback_bn: z.string().default(""),
});

function systemPrompt(item: ExpressionEntry): string {
  const label = item.kind === "idiom" ? "idiom" : "high-impact IELTS expression";
  return [
    "You are a warm, precise IELTS writing coach for Bangladeshi students.",
    `The student was asked to write ONE English sentence that correctly uses this ${label}: "${item.phrase}" (Bangla meaning: ${item.meaning}).`,
    "Check the sentence for every real mistake (grammar, tense, articles, prepositions, agreement, spelling, punctuation, capitalisation, word choice) and also check whether the expression is used naturally and with the right meaning and form.",
    `Reply ONLY with JSON in exactly this shape (the first part is the writing analysis, then three extra fields):\n${ANALYSIS_SHAPE}\nExtra top-level fields:\n"uses_expression": <true only if the sentence really contains the expression (small grammatical changes such as tense, 'one's' -> 'my', or the '...' gap are fine) AND uses it with the right meaning>,\n"expression_feedback": "<1-2 short simple English sentences about how well the expression was used; if it is missing or misused, say what is wrong>",\n"expression_feedback_bn": "<the same feedback in Bengali>"`,
    RULES,
    "- In 'corrected', keep the student's idea but fix every mistake and make sure the expression is used correctly. If the expression is missing, rewrite the sentence so it uses the expression.",
    "- In 'advanced', also use the expression naturally in a Band 8–9 sentence.",
    "- A sentence that only repeats the example sentence from a book is still fine if it is correct.",
  ].join("\n");
}

/** Checks a sentence the student wrote with a given expression: mistakes, the correct sentence and expression usage. */
export async function checkExpressionSentence(item: ExpressionEntry, sentence: string): Promise<ExpressionSentenceResult> {
  const raw = await groqChatJson({
    system: systemPrompt(item),
    prompt: JSON.stringify({ expression: item.phrase, student_sentence: sentence }),
    temperature: 0.2,
    maxTokens: 4000,
    timeoutMs: 45_000,
  });

  const analysis = normaliseAnalysis(raw, sentence);
  const extra = extraSchema.parse(raw ?? {});
  const bn = clean(extra.expression_feedback_bn, 500);

  return {
    original: sentence,
    analysis,
    usesExpression: extra.uses_expression,
    expressionFeedback: clean(extra.expression_feedback, 400),
    expressionFeedbackBn: BENGALI.test(bn) ? bn : "",
  };
}

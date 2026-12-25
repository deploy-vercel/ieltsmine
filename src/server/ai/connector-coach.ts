import { z } from "zod";
import type { ConnectorEntry, ConnectorSentenceResult } from "@/types/connector";
import { groqChatJson } from "./groq-client";
import { ANALYSIS_SHAPE, BENGALI, RULES, clean, normaliseAnalysis } from "./writing-coach";

const extraSchema = z.object({
  uses_connector: z.boolean().default(false),
  connector_feedback: z.string().default(""),
  connector_feedback_bn: z.string().default(""),
});

function systemPrompt(item: ConnectorEntry): string {
  return [
    "You are a warm, precise IELTS writing coach for Bangladeshi students.",
    `The student was asked to write ONE English sentence that correctly uses this linking word / connector: "${item.connector}" (category: ${item.category}; Bangla meaning: ${item.meaning}).`,
    "Check the sentence for every real mistake (grammar, tense, articles, prepositions, agreement, spelling, punctuation, capitalisation, word choice) and also check whether the connector is used naturally, with the right meaning, in the right position and with correct punctuation (for example a comma after 'However,' or a semicolon before 'however').",
    `Reply ONLY with JSON in exactly this shape (the first part is the writing analysis, then three extra fields):\n${ANALYSIS_SHAPE}\nExtra top-level fields:\n"uses_connector": <true only if the sentence really contains the connector (small changes such as the '...' gap in 'Not only... but also' are fine) AND uses it with the right meaning and structure>,\n"connector_feedback": "<1-2 short simple English sentences about how well the connector was used; if it is missing or misused, say what is wrong>",\n"connector_feedback_bn": "<the same feedback in Bengali>"`,
    RULES,
    "- In 'corrected', keep the student's idea but fix every mistake and make sure the connector is used correctly. If the connector is missing, rewrite the sentence so it uses the connector.",
    "- In 'advanced', also use the connector naturally in a Band 8–9 sentence.",
    "- A sentence that only repeats the example sentence from a book is still fine if it is correct.",
  ].join("\n");
}

/** Checks a sentence the student wrote with a given connector: mistakes, the correct sentence and connector usage. */
export async function checkConnectorSentence(item: ConnectorEntry, sentence: string): Promise<ConnectorSentenceResult> {
  const raw = await groqChatJson({
    system: systemPrompt(item),
    prompt: JSON.stringify({ connector: item.connector, student_sentence: sentence }),
    temperature: 0.2,
    maxTokens: 4000,
    timeoutMs: 45_000,
  });

  const analysis = normaliseAnalysis(raw, sentence);
  const extra = extraSchema.parse(raw ?? {});
  const bn = clean(extra.connector_feedback_bn, 500);

  return {
    original: sentence,
    analysis,
    usesConnector: extra.uses_connector,
    connectorFeedback: clean(extra.connector_feedback, 400),
    connectorFeedbackBn: BENGALI.test(bn) ? bn : "",
  };
}

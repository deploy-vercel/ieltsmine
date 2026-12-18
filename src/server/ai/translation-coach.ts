import { z } from "zod";
import { ApiError } from "../errors";
import { groqChatJson } from "./groq-client";
import { ANALYSIS_SHAPE, BENGALI, RULES, clean, normaliseAnalysis } from "./writing-coach";
import type { TranslationLevel, WritingAnalysis } from "@/types/writing";

const LEVEL_HINT: Record<TranslationLevel, string> = {
  easy: "simple present or past tense, 8–12 words, common vocabulary (about IELTS band 5)",
  medium: "one sentence with a connector such as because/although/while, 14–20 words (about band 6–6.5)",
  hard: "a complex academic sentence (passive, relative clause or conditional), 20–28 words (about band 7+)",
};

const exerciseSchema = z.object({ bangla: z.string(), english: z.string() });

/** Creates an IELTS-standard Bangla sentence plus a reference English translation. */
export async function generateTranslationExercise(
  level: TranslationLevel,
  topic: string,
  avoid: string[],
): Promise<{ bangla: string; reference: string }> {
  const raw = await groqChatJson({
    system: [
      "You create translation exercises for IELTS students in Bangladesh.",
      'Reply ONLY with JSON: {"bangla": "<a Bangla sentence>", "english": "<its best natural English translation>"}',
      "- The Bangla sentence must be natural Bengali script, in an IELTS-standard academic/everyday context, and have one clear correct English meaning.",
      "- The English translation must be grammatically perfect and IELTS-standard.",
      "- Do not use names of real people, and do not repeat any sentence listed in `avoid`.",
    ].join("\n"),
    prompt: JSON.stringify({
      difficulty: LEVEL_HINT[level],
      topic: topic === "any" ? "a common IELTS topic of your choice" : topic,
      avoid,
    }),
    temperature: 0.9,
    maxTokens: 1500,
    timeoutMs: 30_000,
  });

  const parsed = exerciseSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(502, "The AI answered in an unexpected format. Please try again.");
  const bangla = clean(parsed.data.bangla, 400);
  const reference = clean(parsed.data.english, 500);
  if (!BENGALI.test(bangla) || reference.length < 8) {
    throw new ApiError(502, "The AI could not create a good exercise. Please try again.");
  }
  return { bangla, reference };
}

const TRANSLATE_SYSTEM = [
  "You are a warm, precise IELTS writing coach for Bangladeshi students.",
  "The student was shown a Bangla sentence and tried to translate it into English. You get the Bangla sentence, a reference English translation and the student's answer.",
  "Judge the student's answer by meaning, grammar and naturalness. A different but correct wording is fine; do not penalise it just because it differs from the reference.",
  `Reply ONLY with JSON in exactly this shape, with one extra field "score" (integer 0-100 for overall quality):\n${ANALYSIS_SHAPE}`,
  '- "corrected" must be the student\'s own answer fixed minimally (not the reference). Only if the answer is unrelated to the Bangla sentence, use the reference.',
  '- "bangla" must be the original Bangla sentence given to the student.',
  "- If the student's answer misses part of the meaning, add that as a mistake of type \"Meaning\" (wrong = the closest words from the answer).",
  RULES,
].join("\n");

/** Grades the student's English translation of a Bangla sentence. */
export async function checkTranslation(input: {
  bangla: string;
  reference: string;
  answer: string;
}): Promise<WritingAnalysis> {
  const raw = await groqChatJson({
    system: TRANSLATE_SYSTEM,
    prompt: JSON.stringify({
      bangla_sentence: input.bangla,
      reference_translation: input.reference,
      student_text: input.answer,
    }),
    temperature: 0.2,
    maxTokens: 4000,
    timeoutMs: 45_000,
  });
  return normaliseAnalysis(raw, input.answer, input.bangla);
}

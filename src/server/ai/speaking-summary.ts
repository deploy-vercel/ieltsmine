import { z } from "zod";
import { ApiError } from "../errors";
import type { SpeakingSummaryInput } from "../validation/schemas";
import { groqChatJson } from "./groq-client";
import { list, mistakeSchema, num, plain, str, toMistakes } from "./speaking-shared";
import { SUMMARY_SYSTEM } from "./speaking-summary-prompt";
import { BENGALI, clean } from "./writing-coach";
import type { SpeakingSummary } from "@/types/speaking";

const summarySchema = z.object({
  overall: str,
  overall_bn: str,
  estimated_band: num,
  scores: z.object({ fluency: num, grammar: num, vocabulary: num, pronunciation: num }).nullish(),
  strengths: list(str),
  mistakes: list(mistakeSchema),
  patterns: list(z.object({ title: str, explanation: str, how_to_improve: str })),
  pronunciation: list(z.object({ word: str, tip: str })),
  vocabulary: list(z.object({ phrase: str, meaning: str, example: str })),
  next_steps: list(str),
  practice_task: str,
});

const toBand = (value: number | null): number | null =>
  value === null ? null : Math.round(Math.max(0, Math.min(9, value)) * 2) / 2;

/** Final report for a finished conversation: mistakes, patterns, how to improve and the correct forms. */
export async function summariseSession(input: SpeakingSummaryInput): Promise<SpeakingSummary> {
  const transcript = input.transcript.slice(-80);
  const studentText = input.transcript
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join(" ");
  const spokenTurns = input.feedback.filter((f) => f.spoken).length;

  const raw = await groqChatJson({
    system: SUMMARY_SYSTEM,
    prompt: JSON.stringify({
      session: { mode: input.mode, level: input.level, topic: input.topic, minutes: Math.round(input.durationSeconds / 60) },
      student_turns: input.feedback.length,
      spoken_turns: spokenTurns,
      conversation: transcript.map((m) => ({ speaker: m.role === "user" ? "student" : "buddy", text: m.content.slice(0, 600) })),
      live_feedback_given_during_the_chat: input.feedback.slice(-40),
    }),
    temperature: 0.2,
    maxTokens: 6000,
    timeoutMs: 55_000,
  });

  const parsed = summarySchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(502, "The AI answered in an unexpected format. Please try again.");
  const data = parsed.data;

  const overall = plain(data.overall, 800);
  const fluency = toBand(data.scores?.fluency ?? null);
  const grammar = toBand(data.scores?.grammar ?? null);
  const vocabulary = toBand(data.scores?.vocabulary ?? null);
  const pronunciationScore = spokenTurns > 0 ? toBand(data.scores?.pronunciation ?? null) : null;

  const known = [fluency, grammar, vocabulary, pronunciationScore].filter((s): s is number => s !== null);
  const estimated = toBand(data.estimated_band) ?? (known.length ? toBand(known.reduce((a, b) => a + b, 0) / known.length) : null);
  if (!overall || estimated === null) throw new ApiError(502, "The AI could not write the summary. Please try again.");

  const liveWords = new Set(input.feedback.flatMap((f) => f.pronunciation.map((w) => w.toLowerCase())));
  const overallBn = clean(data.overall_bn, 1200);

  return {
    overall,
    overallBn: BENGALI.test(overallBn) ? overallBn : "",
    estimatedBand: estimated,
    scores: { fluency, grammar, vocabulary, pronunciation: pronunciationScore },
    strengths: data.strengths.map((s) => plain(s, 300)).filter(Boolean).slice(0, 6),
    mistakes: toMistakes(data.mistakes, studentText, 12, spokenTurns > 0),
    patterns: data.patterns
      .map((p) => ({ title: plain(p.title, 120), explanation: plain(p.explanation, 600), howToImprove: plain(p.how_to_improve, 600) }))
      .filter((p) => p.title && p.howToImprove)
      .slice(0, 6),
    pronunciation:
      spokenTurns > 0
        ? data.pronunciation
            .map((p) => ({ word: clean(p.word, 60), tip: plain(p.tip, 300) }))
            .filter((p) => p.word && liveWords.has(p.word.toLowerCase()))
            .slice(0, 8)
        : [],
    vocabulary: data.vocabulary
      .map((v) => ({ phrase: clean(v.phrase, 120), meaning: clean(v.meaning, 200), example: plain(v.example, 300) }))
      .filter((v) => v.phrase)
      .slice(0, 8),
    nextSteps: data.next_steps.map((s) => plain(s, 400)).filter(Boolean).slice(0, 6),
    practiceTask: plain(data.practice_task, 600),
  };
}

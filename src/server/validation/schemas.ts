import { z } from "zod";

export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 50;
export const MIN_MINUTES = 1;
export const MAX_MINUTES = 120;

export const vocabularyQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  letter: z
    .string()
    .regex(/^[a-zA-Z]$/, "letter must be a single A–Z character")
    .optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).default(24),
});
export type VocabularyQuery = z.infer<typeof vocabularyQuerySchema>;

export const addWordSchema = z.object({
  word: z
    .string()
    .trim()
    .min(2, "Enter a word with at least 2 letters.")
    .max(40, "That is too long for a vocabulary word.")
    .regex(/^[A-Za-z][A-Za-z' -]*$/, "Use English letters only (spaces, hyphens and apostrophes are allowed)."),
});

export const wordLabQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
});

export const writingCheckSchema = z.object({
  text: z
    .string()
    .trim()
    .min(3, "Write at least a few words first.")
    .max(700, "Please keep it under 700 characters so the feedback stays focused."),
});

export const TRANSLATION_TOPICS = [
  "any",
  "education",
  "environment",
  "technology",
  "health",
  "society",
  "work",
  "travel",
  "culture",
] as const;

export const translationPracticeSchema = z.object({
  level: z.enum(["easy", "medium", "hard"]).default("medium"),
  topic: z.enum(TRANSLATION_TOPICS).default("any"),
  /** "ai" = brand-new sentence from AI, "saved" = one of the student's saved Translation Studio texts. */
  source: z.enum(["ai", "saved"]).default("ai"),
});

const BENGALI_TEXT = /[\u0980-\u09FF]/;

export const translateBanglaSchema = z.object({
  text: z
    .string()
    .trim()
    .min(2, "Write some Bangla text first.")
    .max(600, "Please keep it under 600 characters so the translation stays accurate.")
    .refine((value) => BENGALI_TEXT.test(value), "Please write in Bangla (Bengali script)."),
});

const englishVersion = z.string().trim().min(3).max(1500);

export const saveTranslationSchema = z.object({
  bangla: translateBanglaSchema.shape.text,
  beginner: englishVersion,
  medium: englishVersion,
  advanced: englishVersion,
});
export type SaveTranslationInput = z.infer<typeof saveTranslationSchema>;

export const translationCheckSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(2, "Write your English translation first.")
    .max(700, "Please keep your answer under 700 characters."),
});

const shortText = (max: number) => z.string().trim().max(max);

export const saveWritingSchema = z.object({
  source: z.enum(["check", "translation"]).default("check"),
  original: z.string().trim().min(1).max(1000),
  corrected: shortText(1000),
  bangla: shortText(1500).default(""),
  advanced: shortText(1500).default(""),
  advancedBangla: shortText(2000).default(""),
  mistakes: z
    .array(
      z.object({
        wrong: shortText(300),
        correct: shortText(300),
        type: shortText(40),
        explanation: shortText(500),
        explanationBn: shortText(600),
      }),
    )
    .max(30)
    .default([]),
  upgrades: z.array(z.object({ phrase: shortText(120), meaning: shortText(200) })).max(10).default([]),
});
export type SaveWritingInput = z.infer<typeof saveWritingSchema>;

export const SPEAKING_MODES = ["chat", "ielts"] as const;
export const SPEAKING_LEVELS = ["beginner", "intermediate", "advanced"] as const;

const speakingSetup = {
  mode: z.enum(SPEAKING_MODES).default("chat"),
  level: z.enum(SPEAKING_LEVELS).default("intermediate"),
  topic: shortText(100).default(""),
};

const chatTurn = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
});

export const speakingTurnSchema = z
  .object({
    ...speakingSetup,
    history: z.array(chatTurn).max(200).default([]),
    userText: z.string().trim().min(1, "Say or write something first.").max(1500, "That message is too long. Please say it in smaller parts.").optional(),
    heard: z
      .object({
        confidence: z.number().min(0).max(1).optional(),
        alternatives: z.array(z.string().trim().max(600)).max(5).default([]),
      })
      .optional(),
  })
  .refine((data) => data.userText !== undefined || data.history.length === 0, {
    message: "Say or write something first.",
    path: ["userText"],
  });
export type SpeakingTurnInput = z.infer<typeof speakingTurnSchema>;

const liveFeedback = z.object({
  said: shortText(1500),
  corrected: shortText(1600).default(""),
  spoken: z.boolean().default(false),
  mistakes: z
    .array(z.object({ wrong: shortText(300), correct: shortText(300), type: shortText(40).default("") }))
    .max(10)
    .default([]),
  pronunciation: z.array(shortText(40)).max(5).default([]),
});

export const speakingSummarySchema = z
  .object({
    ...speakingSetup,
    transcript: z.array(chatTurn).min(2).max(200),
    feedback: z.array(liveFeedback).max(60).default([]),
    durationSeconds: z.number().int().min(0).max(86400).default(0),
  })
  .refine((data) => data.transcript.some((m) => m.role === "user"), { message: "Talk a little first, then ask for the summary." });
export type SpeakingSummaryInput = z.infer<typeof speakingSummarySchema>;

const mistakeShape = z.object({
  wrong: shortText(300),
  correct: shortText(300),
  type: shortText(40),
  explanation: shortText(500),
  explanationBn: shortText(600),
});

const feedbackShape = z.object({
  isCorrect: z.boolean(),
  corrected: shortText(1600),
  mistakes: z.array(mistakeShape).max(20).default([]),
  advanced: shortText(800).default(""),
  upgrades: z.array(z.object({ phrase: shortText(120), meaning: shortText(200) })).max(8).default([]),
  pronunciation: z
    .array(z.object({ word: shortText(40), issue: shortText(200), tip: shortText(300), say: shortText(80), repeat: z.boolean() }))
    .max(5)
    .default([]),
  praise: shortText(200).default(""),
});

const savedMessage = z.object({
  id: shortText(64),
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
  spoken: z.boolean().optional(),
  spokenFeedback: shortText(400).optional(),
  feedback: feedbackShape.optional(),
});

const band = z.number().min(0).max(9);

const summaryShape = z.object({
  overall: shortText(800),
  overallBn: shortText(1200).default(""),
  estimatedBand: band,
  scores: z.object({
    fluency: band.nullable(),
    grammar: band.nullable(),
    vocabulary: band.nullable(),
    pronunciation: band.nullable(),
  }),
  strengths: z.array(shortText(300)).max(8).default([]),
  mistakes: z.array(mistakeShape).max(15).default([]),
  patterns: z
    .array(z.object({ title: shortText(120), explanation: shortText(600), howToImprove: shortText(600) }))
    .max(8)
    .default([]),
  pronunciation: z.array(z.object({ word: shortText(60), tip: shortText(300) })).max(10).default([]),
  vocabulary: z
    .array(z.object({ phrase: shortText(120), meaning: shortText(200), example: shortText(300) }))
    .max(10)
    .default([]),
  nextSteps: z.array(shortText(400)).max(8).default([]),
  practiceTask: shortText(600).default(""),
});

export const saveSpeakingSchema = z.object({
  ...speakingSetup,
  turns: z.number().int().min(0).max(200),
  durationSeconds: z.number().int().min(0).max(86400),
  transcript: z.array(savedMessage).min(1).max(200),
  summary: summaryShape,
});
export type SaveSpeakingInput = z.infer<typeof saveSpeakingSchema>;

export const numericIdSchema = z.coerce.number().int().min(1, "Invalid id.");

export const EXPRESSION_KINDS = ["expression", "idiom"] as const;

export const expressionsQuerySchema = z.object({
  kind: z.enum(EXPRESSION_KINDS).optional(),
});

export const expressionQuizSchema = z.object({
  kind: z.enum(EXPRESSION_KINDS).optional(),
  count: z.coerce.number().int().min(1).max(50).default(10),
});

export const expressionAnswerSchema = z.object({
  id: z.number().int().min(1),
  selected: z.string().trim().min(1, "Choose an answer first.").max(300),
});

export const expressionSentenceSchema = z.object({
  id: z.number().int().min(1),
  sentence: z
    .string()
    .trim()
    .min(5, "Write a full sentence first.")
    .max(400, "Please keep your sentence under 400 characters so the feedback stays focused."),
});

export const connectorQuizSchema = z.object({
  category: z.string().trim().min(1).max(100).optional(),
  count: z.coerce.number().int().min(1).max(50).default(10),
});

export const connectorAnswerSchema = z.object({
  id: z.number().int().min(1),
  selected: z.string().trim().min(1, "Choose an answer first.").max(300),
});

export const connectorSentenceSchema = z.object({
  id: z.number().int().min(1),
  sentence: z
    .string()
    .trim()
    .min(5, "Write a full sentence first.")
    .max(400, "Please keep your sentence under 400 characters so the feedback stays focused."),
});

export const createTestSchema = z.object({
  questionCount: z.number().int().min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  durationMinutes: z.number().int().min(MIN_MINUTES).max(MAX_MINUTES),
});
export type CreateTestInput = z.infer<typeof createTestSchema>;

export const sessionIdSchema = z.uuid({ error: "Invalid test id." });

const answerValue = z.union([z.string().max(300), z.record(z.string().max(120), z.string().max(300))]);

export const submitTestSchema = z.object({
  answers: z
    .record(z.string().max(32), answerValue)
    .refine((answers) => Object.keys(answers).length <= MAX_QUESTIONS, "Too many answers."),
});

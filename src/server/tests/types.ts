import type { QuestionType } from "@/types/test";

/** Server-side question records, stored in test_sessions.questions (jsonb). They contain the answers. */

export interface StoredChoiceQuestion {
  id: string;
  type: "meaning" | "synonym" | "antonym" | "sentence";
  prompt: string;
  word: string;
  options: string[];
  /** Sentence questions only: Bangla translation of the saved sentence. */
  hint?: string;
  correct: string;
  /** Per-option explanation of why that option is wrong (used when the student picked it). */
  optionNotes: Record<string, string>;
  whyCorrect: string;
}

export interface StoredFillBlankQuestion {
  id: string;
  type: "fill_blank";
  prompt: string;
  pattern: string;
  length: number;
  clues: { meaning: string; synonyms: string[] };
  answer: string;
  synonyms: string[];
  whyCorrect: string;
}

export interface StoredMatchQuestion {
  id: string;
  type: "match";
  prompt: string;
  pairs: Array<{ word: string; meaning: string }>;
  /** Shuffled meanings. */
  meanings: string[];
  whyCorrect: string;
}

export type StoredQuestion = StoredChoiceQuestion | StoredFillBlankQuestion | StoredMatchQuestion;

export type { QuestionType };

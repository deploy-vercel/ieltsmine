export type WritingSource = "check" | "translation";
export type TranslationLevel = "easy" | "medium" | "hard";

export interface WritingMistake {
  /** Exact text copied from the student's writing. */
  wrong: string;
  correct: string;
  type: string;
  explanation: string;
  explanationBn: string;
}

export interface WritingUpgrade {
  phrase: string;
  meaning: string;
}

export interface WritingAnalysis {
  isCorrect: boolean;
  mistakes: WritingMistake[];
  corrected: string;
  bangla: string;
  advanced: string;
  advancedBangla: string;
  upgrades: WritingUpgrade[];
  tip: string;
  /** 0-100, only for translation tests. */
  score?: number;
}

export interface SavedWriting {
  id: number;
  source: WritingSource;
  original: string;
  corrected: string;
  bangla: string;
  advanced: string;
  advancedBangla: string;
  mistakes: WritingMistake[];
  upgrades: WritingUpgrade[];
  createdAt: string;
}

export interface TranslationExercise {
  id: string;
  bangla: string;
  level: TranslationLevel;
}

export interface TranslationResult {
  analysis: WritingAnalysis;
  /** The student's own answer, as submitted. */
  answer: string;
  /** The model English translation. */
  reference: string;
  bangla: string;
}

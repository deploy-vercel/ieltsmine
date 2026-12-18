export type QuestionType = "meaning" | "synonym" | "antonym" | "sentence" | "fill_blank" | "match";

/** Everything below is safe to send to the browser – it never contains answers. */
export interface ChoiceQuestion {
  id: string;
  type: "meaning" | "synonym" | "antonym" | "sentence";
  prompt: string;
  word: string;
  options: string[];
  /** Sentence questions only: the Bangla translation of the sentence, shown as an optional hint. */
  hint?: string;
}

export interface FillBlankQuestion {
  id: string;
  type: "fill_blank";
  prompt: string;
  /** e.g. "a _ _ _ _ _ _ _ _ _" */
  pattern: string;
  length: number;
  clues: { meaning: string; synonyms: string[] };
}

export interface MatchQuestion {
  id: string;
  type: "match";
  prompt: string;
  words: string[];
  /** Shuffled meanings the student matches to the words. */
  meanings: string[];
}

export type PublicQuestion = ChoiceQuestion | FillBlankQuestion | MatchQuestion;

/** string for choice / fill-in; word -> meaning map for match questions. */
export type AnswerValue = string | Record<string, string>;
export type AnswerMap = Record<string, AnswerValue>;

export interface TestSessionPublic {
  id: string;
  questions: PublicQuestion[];
  durationSeconds: number;
  remainingSeconds: number;
  submitted: boolean;
}

export type ReviewStatus = "correct" | "incorrect" | "unanswered";

export interface MatchPairReview {
  word: string;
  selected: string | null;
  correct: string;
  isCorrect: boolean;
}

export interface QuestionReview {
  questionId: string;
  number: number;
  type: QuestionType;
  prompt: string;
  status: Exclude<ReviewStatus, "correct">;
  selectedAnswer: string | null;
  correctAnswer: string;
  whyWrong: string | null;
  whyCorrect: string;
  pairs?: MatchPairReview[];
}

export interface TestResult {
  sessionId: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  /** 0–100, one decimal place. */
  accuracy: number;
  score: number;
  maxScore: number;
  timeTakenSeconds: number;
  durationSeconds: number;
  /** Only incorrect and unanswered questions. */
  reviews: QuestionReview[];
}

export interface AiExplanation {
  explanation: string;
  memoryTip: string;
  example: string;
}

export interface AiExplanationsResponse {
  available: boolean;
  explanations: Record<string, AiExplanation>;
}

import type { WritingAnalysis } from "./writing";

export type ExpressionKind = "expression" | "idiom";

export interface ExpressionEntry {
  id: number;
  kind: ExpressionKind;
  /** The number printed on the study sheet. */
  position: number;
  category: string;
  categoryBn: string;
  phrase: string;
  /** Bangla meaning. */
  meaning: string;
  example: string;
  /** Public path of the source image, e.g. /re_expressions_image/1.jpg */
  image: string;
}

/** A test question. The correct option is NOT included – it is checked on the server. */
export interface ExpressionQuestion {
  id: number;
  kind: ExpressionKind;
  phrase: string;
  category: string;
  options: string[];
}

export interface ExpressionAnswerResult {
  correct: boolean;
  /** The correct Bangla meaning. */
  answer: string;
  example: string;
}

export interface ExpressionSentenceResult {
  original: string;
  analysis: WritingAnalysis;
  /** Did the student's sentence actually use the expression, and use it correctly? */
  usesExpression: boolean;
  expressionFeedback: string;
  expressionFeedbackBn: string;
}

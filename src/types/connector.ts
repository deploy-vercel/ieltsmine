import type { WritingAnalysis } from "./writing";

export interface ConnectorEntry {
  id: number;
  /** The number printed on the study sheet (1–200). */
  position: number;
  category: string;
  categoryBn: string;
  connector: string;
  /** Bangla meaning. */
  meaning: string;
  example: string;
  /** Public path of the source image, e.g. /ref_connectors_image/1.jpg */
  image: string;
}

/** A test question. The correct option is NOT included – it is checked on the server. */
export interface ConnectorQuestion {
  id: number;
  connector: string;
  category: string;
  options: string[];
}

export interface ConnectorAnswerResult {
  correct: boolean;
  /** The correct Bangla meaning. */
  answer: string;
  example: string;
}

export interface ConnectorSentenceResult {
  original: string;
  analysis: WritingAnalysis;
  /** Did the student's sentence actually use the connector, and use it correctly? */
  usesConnector: boolean;
  connectorFeedback: string;
  connectorFeedbackBn: string;
}

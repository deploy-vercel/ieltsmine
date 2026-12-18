import type { WritingMistake, WritingUpgrade } from "./writing";

export type SpeakingMode = "chat" | "ielts";
export type SpeakingLevel = "beginner" | "intermediate" | "advanced";

export interface SpeakingSetup {
  mode: SpeakingMode;
  level: SpeakingLevel;
  /** Free text, may be empty ("anything"). */
  topic: string;
}

export interface PronunciationNote {
  word: string;
  /** What sounded off, in a few words. */
  issue: string;
  tip: string;
  /** Respelling, e.g. "com-fer-ta-bul". */
  say: string;
  /** True when the student should say the word again. */
  repeat: boolean;
}

export interface SpeakingFeedback {
  isCorrect: boolean;
  corrected: string;
  mistakes: WritingMistake[];
  advanced: string;
  upgrades: WritingUpgrade[];
  pronunciation: PronunciationNote[];
  praise: string;
}

export interface SpeakingTurnResult {
  /** What the buddy says next. */
  reply: string;
  /** Short spoken correction, read aloud before the reply. Empty when nothing needs fixing. */
  spokenFeedback: string;
  /** Null for the buddy's opening message. */
  feedback: SpeakingFeedback | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** True when the student said it by voice (false/undefined when typed). */
  spoken?: boolean;
  feedback?: SpeakingFeedback;
  spokenFeedback?: string;
}

export interface SpeakingTurnRequest extends SpeakingSetup {
  history: Array<{ role: "user" | "assistant"; content: string }>;
  userText?: string;
  heard?: { confidence?: number; alternatives: string[] };
}

export interface SpeakingSummaryRequest extends SpeakingSetup {
  transcript: Array<{ role: "user" | "assistant"; content: string }>;
  feedback: Array<{
    said: string;
    corrected: string;
    spoken: boolean;
    mistakes: Array<{ wrong: string; correct: string; type: string }>;
    pronunciation: string[];
  }>;
  durationSeconds: number;
}

export interface SummaryPattern {
  title: string;
  explanation: string;
  howToImprove: string;
}

export interface SummaryScores {
  fluency: number | null;
  grammar: number | null;
  vocabulary: number | null;
  /** Null when the student only typed. */
  pronunciation: number | null;
}

export interface SpeakingSummary {
  overall: string;
  overallBn: string;
  /** AI estimate on the 0-9 IELTS scale (0.5 steps). Not an official score. */
  estimatedBand: number;
  scores: SummaryScores;
  strengths: string[];
  mistakes: WritingMistake[];
  patterns: SummaryPattern[];
  pronunciation: Array<{ word: string; tip: string }>;
  vocabulary: Array<{ phrase: string; meaning: string; example: string }>;
  nextSteps: string[];
  practiceTask: string;
}

export interface SavedSpeaking extends SpeakingSetup {
  id: number;
  turns: number;
  durationSeconds: number;
  transcript: ChatMessage[];
  summary: SpeakingSummary;
  createdAt: string;
}

export type SaveSpeakingBody = Omit<SavedSpeaking, "id" | "createdAt">;

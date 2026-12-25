import type {
  AiExplanationsResponse,
  AnswerMap,
  TestResult,
  TestSessionPublic,
} from "@/types/test";
import type { VocabularyEntry, VocabularyPage, VocabularySentencesResult } from "@/types/vocabulary";
import type { AddWordLabResult, WordLabEntry } from "@/types/word-lab";
import type { GeneratedTranslation, SavedTranslation } from "@/types/translation";
import type {
  ConnectorAnswerResult,
  ConnectorEntry,
  ConnectorQuestion,
  ConnectorSentenceResult,
} from "@/types/connector";
import type {
  ExpressionAnswerResult,
  ExpressionEntry,
  ExpressionKind,
  ExpressionQuestion,
  ExpressionSentenceResult,
} from "@/types/expression";
import type {
  SavedWriting,
  TranslationExercise,
  TranslationLevel,
  TranslationResult,
  WritingAnalysis,
} from "@/types/writing";
import type {
  SaveSpeakingBody,
  SavedSpeaking,
  SpeakingSummary,
  SpeakingSummaryRequest,
  SpeakingTurnRequest,
  SpeakingTurnResult,
} from "@/types/speaking";

export class ClientApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ClientApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ClientApiError("Network problem. Please check your connection and try again.", 0);
  }
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new ClientApiError(data?.error ?? "Something went wrong. Please try again.", response.status);
  }
  return data as T;
}

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export interface VocabularyParams {
  q?: string;
  letter?: string;
  page?: number;
  pageSize?: number;
}

export function fetchVocabulary(params: VocabularyParams, signal?: AbortSignal): Promise<VocabularyPage> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.letter) search.set("letter", params.letter);
  search.set("page", String(params.page ?? 1));
  search.set("pageSize", String(params.pageSize ?? 24));
  return request<VocabularyPage>(`/api/vocabulary?${search}`, { signal });
}

export const addWord = (word: string) =>
  request<{ entry: VocabularyEntry; created: boolean }>("/api/vocabulary", json({ word }));

/** Saved sentences come from the database; the AI is only used the first time a word is opened. */
export const fetchVocabularySentences = (id: number) =>
  request<VocabularySentencesResult>(`/api/vocabulary/${id}/sentences`, { method: "POST" });

export const fetchWordLab = (q?: string) =>
  request<{ items: WordLabEntry[] }>(`/api/word-lab${q ? `?q=${encodeURIComponent(q)}` : ""}`);

export const addWordLab = (word: string) => request<AddWordLabResult>("/api/word-lab", json({ word }));

export const deleteWordLab = (id: number) => request<{ deleted: boolean }>(`/api/word-lab/${id}`, { method: "DELETE" });

export const fetchExpressions = (kind?: ExpressionKind) =>
  request<{ items: ExpressionEntry[] }>(`/api/expressions${kind ? `?kind=${kind}` : ""}`);

export const fetchExpressionQuiz = (kind: ExpressionKind | undefined, count: number) =>
  request<{ questions: ExpressionQuestion[] }>(`/api/expressions/quiz?count=${count}${kind ? `&kind=${kind}` : ""}`);

export const answerExpression = (id: number, selected: string) =>
  request<ExpressionAnswerResult>("/api/expressions/answer", json({ id, selected }));

export const checkExpressionSentence = (id: number, sentence: string) =>
  request<ExpressionSentenceResult>("/api/expressions/sentence", json({ id, sentence }));

export const fetchConnectors = () => request<{ items: ConnectorEntry[] }>("/api/connectors");

export const fetchConnectorQuiz = (category: string | undefined, count: number) =>
  request<{ questions: ConnectorQuestion[] }>(
    `/api/connectors/quiz?count=${count}${category ? `&category=${encodeURIComponent(category)}` : ""}`,
  );

export const answerConnector = (id: number, selected: string) =>
  request<ConnectorAnswerResult>("/api/connectors/answer", json({ id, selected }));

export const checkConnectorSentence = (id: number, sentence: string) =>
  request<ConnectorSentenceResult>("/api/connectors/sentence", json({ id, sentence }));

export const checkWriting = (text: string) =>
  request<{ original: string; analysis: WritingAnalysis }>("/api/writing/check", json({ text }));

export const fetchSavedWriting = () => request<{ items: SavedWriting[] }>("/api/writing/saved");

export const saveWriting = (body: Omit<SavedWriting, "id" | "createdAt">) =>
  request<{ item: SavedWriting }>("/api/writing/saved", json(body));

export const deleteSavedWriting = (id: number) =>
  request<{ deleted: boolean }>(`/api/writing/saved/${id}`, { method: "DELETE" });

export const newTranslationExercise = (level: TranslationLevel, topic: string, source: "ai" | "saved" = "ai") =>
  request<TranslationExercise>("/api/writing/translation", json({ level, topic, source }));

export const generateTranslation = (text: string) =>
  request<{ translation: GeneratedTranslation }>("/api/translation/generate", json({ text }));

export const fetchSavedTranslations = () => request<{ items: SavedTranslation[] }>("/api/translation");

export const saveTranslation = (body: GeneratedTranslation) =>
  request<{ item: SavedTranslation }>("/api/translation", json(body));

export const deleteSavedTranslation = (id: number) =>
  request<{ deleted: boolean }>(`/api/translation/${id}`, { method: "DELETE" });

export const checkTranslation = (id: string, answer: string) =>
  request<TranslationResult>(`/api/writing/translation/${id}`, json({ answer }));

export const createTest = (questionCount: number, durationMinutes: number) =>
  request<TestSessionPublic>("/api/tests", json({ questionCount, durationMinutes }));

export const fetchTest = (id: string) => request<TestSessionPublic>(`/api/tests/${id}`);

export const submitTest = (id: string, answers: AnswerMap) =>
  request<TestResult>(`/api/tests/${id}/submit`, json({ answers }));

export const fetchResult = (id: string) => request<TestResult>(`/api/tests/${id}/result`);

export const fetchExplanations = (id: string) =>
  request<AiExplanationsResponse>(`/api/tests/${id}/explanations`, { method: "POST" });

export const speakingTurn = (body: SpeakingTurnRequest) => request<SpeakingTurnResult>("/api/speaking/turn", json(body));

export const fetchSpeakingSummary = (body: SpeakingSummaryRequest) =>
  request<{ summary: SpeakingSummary }>("/api/speaking/summary", json(body));

export const fetchSavedSpeaking = () => request<{ items: SavedSpeaking[] }>("/api/speaking/saved");

export const saveSpeaking = (body: SaveSpeakingBody) => request<{ item: SavedSpeaking }>("/api/speaking/saved", json(body));

export const deleteSavedSpeaking = (id: number) =>
  request<{ deleted: boolean }>(`/api/speaking/saved/${id}`, { method: "DELETE" });

import { getGroqConfig } from "../env";
import type { AiExplanation, QuestionReview } from "@/types/test";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_ITEMS = 10;
const TIMEOUT_MS = 25_000;

export function isAiConfigured(): boolean {
  return getGroqConfig() !== null;
}

function clip(value: string | null, max = 300): string {
  return (value ?? "(no answer)").slice(0, max);
}

function buildPrompt(reviews: QuestionReview[]): string {
  const items = reviews.map((r) => ({
    id: r.questionId,
    status: r.status === "unanswered" ? "student left this blank" : "student answered wrongly",
    question: clip(r.prompt),
    student_answer: clip(r.selectedAnswer),
    correct_answer: clip(r.correctAnswer, 500),
    facts: clip(r.whyCorrect, 500),
  }));

  return [
    "You are a friendly IELTS vocabulary tutor for Bangladeshi students.",
    "For each item below the student answered incorrectly. The correct answer is already verified â€“ never dispute it.",
    "Write for each item:",
    '- "explanation": 2 short, simple sentences explaining why the correct answer is right and why the student answer is wrong (or was missing).',
    '- "memoryTip": one short trick to remember the word.',
    '- "example": one simple English example sentence using the target word.',
    'Return ONLY JSON in this shape: {"items":[{"id":"q1","explanation":"...","memoryTip":"...","example":"..."}]}',
    "If status says the student left it blank, do not mention a wrong answer: explain the correct answer and how to recognise it next time.",
    "Always name the target word and its Bengali meaning or synonym in the explanation. Never say the student's answer was correct.",
    "Use only the facts provided. Keep every field under 220 characters.",
    "",
    JSON.stringify(items),
  ].join("\n");
}

function sanitize(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 400) : "";
}

function parseResponse(content: string, allowedIds: Set<string>): Record<string, AiExplanation> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    return {};
  }
  const items = (parsed as { items?: unknown })?.items;
  if (!Array.isArray(items)) return {};

  const result: Record<string, AiExplanation> = {};
  for (const item of items) {
    const record = item as Record<string, unknown>;
    const id = sanitize(record?.id);
    if (!allowedIds.has(id)) continue;
    const explanation = sanitize(record.explanation);
    if (!explanation) continue;
    result[id] = { explanation, memoryTip: sanitize(record.memoryTip), example: sanitize(record.example) };
  }
  return result;
}

/**
 * Asks Groq for friendly explanations for wrong answers.
 * Returns null if Groq is not configured or the call fails â€“ callers fall back to the built-in explanations.
 * This never influences scoring.
 */
export async function generateExplanations(
  reviews: QuestionReview[],
): Promise<Record<string, AiExplanation> | null> {
  const config = getGroqConfig();
  if (!config) return null;

  const subset = reviews.slice(0, MAX_ITEMS);
  if (subset.length === 0) return {};

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.3,
        max_tokens: 6000,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: buildPrompt(subset) }],
      }),
    });
    if (!response.ok) {
      console.error(`[groq] HTTP ${response.status}`);
      return null;
    }
    const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    return parseResponse(content, new Set(subset.map((r) => r.questionId)));
  } catch (error) {
    console.error("[groq] request failed:", error instanceof Error ? error.message : error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

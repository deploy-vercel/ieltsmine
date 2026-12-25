import { ApiError } from "../errors";
import { getGroqConfig } from "../env";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

interface ChatJsonOptions {
  system?: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

/**
 * Calls Groq in JSON mode and returns the parsed JSON.
 * Throws ApiError (503 not configured / 502 upstream problem) so routes can report it cleanly.
 */
export async function groqChatJson(options: ChatJsonOptions): Promise<unknown> {
  const config = getGroqConfig();
  if (!config) throw new ApiError(503, "AI is not configured. Add GROQ_API_KEY to .env.local.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 25_000);
  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.maxTokens ?? 800,
        response_format: { type: "json_object" },
        messages: [
          ...(options.system ? [{ role: "system", content: options.system }] : []),
          { role: "user", content: options.prompt },
        ],
      }),
    });
    if (!response.ok) {
      console.error(`[groq] HTTP ${response.status}`);
      if (response.status === 401 || response.status === 403) {
        throw new ApiError(
          503,
          "The Groq API key is invalid or expired. Create a new key at console.groq.com, put it in GROQ_API_KEY in .env.local, then restart the server.",
        );
      }
      if (response.status === 429) {
        throw new ApiError(429, "The AI service is busy (rate limit reached). Please wait a minute and try again.");
      }
      throw new ApiError(502, "The AI service is unavailable right now. Please try again in a moment.");
    }
    const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new ApiError(502, "The AI returned an empty answer. Please try again.");
    try {
      return JSON.parse(content);
    } catch {
      throw new ApiError(502, "The AI returned an unreadable answer. Please try again.");
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error("[groq] request failed:", error instanceof Error ? error.message : error);
    throw new ApiError(502, "Could not reach the AI service. Please try again.");
  } finally {
    clearTimeout(timer);
  }
}

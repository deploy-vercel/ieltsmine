import { ConfigError } from "./errors";

/** Server-only. Never import this file from a client component. */
export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new ConfigError(
      "DATABASE_URL is not set. Add your Neon connection string to .env.local, then run `npm run db:setup`.",
    );
  }
  return url;
}

export interface GroqConfig {
  apiKey: string;
  model: string;
}

/** Returns null when Groq is not configured â€“ AI features are optional. */
export function getGroqConfig(): GroqConfig | null {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  return { apiKey, model: process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b" };
}

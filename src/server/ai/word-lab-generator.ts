import { z } from "zod";
import { ApiError } from "../errors";
import { groqChatJson } from "./groq-client";
import type { WordSentence } from "@/types/word-lab";

export interface GeneratedWordLab {
  word: string;
  meaning: string;
  sentences: WordSentence[];
}

const BENGALI = /[\u0980-\u09FF]/;

const aiSchema = z.object({
  valid: z.boolean(),
  meaning: z.string().optional(),
  sentences: z.array(z.object({ english: z.string(), bangla: z.string() })).optional(),
});

const SYSTEM = [
  "You are an expert IELTS tutor and English–Bengali lexicographer for Bangladeshi students.",
  "Given an English word or short phrase, reply ONLY with JSON:",
  '{"valid": true, "meaning": "<Bengali meaning>", "sentences": [{"english": "...", "bangla": "..."}, {...}, {...}]}',
  "Rules:",
  '- If the input is not a real English word/phrase (gibberish, a name, another language), reply {"valid": false}.',
  "- The meaning must be written in Bengali script, short and clear (1–8 words). If the word has two common senses you may give both separated by a comma.",
  "- Write EXACTLY 3 different sentences that each contain the word EXACTLY as given, spelled identically (do not change its ending: no -s, -ed or -ing forms), because the sentences are later used as fill-in-the-blank test questions.",
  "- Sentences must be IELTS standard: full, grammatically perfect, natural academic/formal register suitable for IELTS Writing, Speaking or Reading (topics like education, environment, technology, health, society, work).",
  "- Each sentence should be 12–28 words, show a different context, and make the meaning of the word clear.",
  "- Each sentence needs a natural, accurate Bangla translation written in Bengali script (not transliteration).",
  "- Do not put the Bengali meaning or any explanation inside the English sentences.",
].join("\n");

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Asks Groq for the Bengali meaning plus 3 IELTS-standard example sentences with Bangla translations. */
export async function generateWordLabEntry(word: string): Promise<GeneratedWordLab> {
  const raw = await groqChatJson({
    system: SYSTEM,
    prompt: JSON.stringify({ word }),
    temperature: 0.4,
    maxTokens: 3000,
    timeoutMs: 40_000,
  });

  const parsed = aiSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(502, "The AI answered in an unexpected format. Please try again.");
  const data = parsed.data;

  if (!data.valid) {
    throw new ApiError(422, `"${word}" does not look like a valid English word. Please check the spelling.`);
  }

  const meaning = data.meaning?.trim() ?? "";
  if (!meaning || !BENGALI.test(meaning) || meaning.length > 160) {
    throw new ApiError(502, "The AI could not produce a clear Bengali meaning. Please try again.");
  }

  // Keep sentences that are complete, translated and actually contain the word's stem.
  const stem = escapeRegExp(word.split(" ")[0].slice(0, Math.max(3, word.split(" ")[0].length - 3)));
  const stemPattern = new RegExp(stem, "i");
  const sentences: WordSentence[] = [];
  for (const item of data.sentences ?? []) {
    const english = item.english.trim().replace(/\s+/g, " ");
    const bangla = item.bangla.trim();
    if (english.length < 15 || english.length > 400 || !BENGALI.test(bangla) || !stemPattern.test(english)) continue;
    if (sentences.some((s) => s.english.toLowerCase() === english.toLowerCase())) continue;
    sentences.push({ english, bangla });
    if (sentences.length === 3) break;
  }
  if (sentences.length < 3) {
    throw new ApiError(502, "The AI could not produce 3 good sentences. Please try again.");
  }

  return { word, meaning, sentences };
}

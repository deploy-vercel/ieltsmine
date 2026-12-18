import { z } from "zod";
import { ApiError } from "../errors";
import { groqChatJson } from "./groq-client";

export interface GeneratedWord {
  word: string;
  meaning: string;
  synonyms: string[];
  antonyms: string[];
}

const BENGALI = /[\u0980-\u09FF]/;

const aiSchema = z.object({
  valid: z.boolean(),
  word: z.string().optional(),
  meaning: z.string().optional(),
  synonyms: z.array(z.string()).optional(),
  antonyms: z.array(z.string()).optional(),
});

const SYSTEM = [
  "You are a precise English–Bengali lexicographer helping IELTS students.",
  "Given an English word or short phrase, reply ONLY with JSON:",
  '{"valid": true, "word": "<lowercase base form as given>", "meaning": "<short Bengali meaning>", "synonyms": ["..."], "antonyms": ["..."]}',
  "Rules:",
  '- If the input is not a real English word/phrase (gibberish, a name, another language), reply {"valid": false}.',
  "- The Bengali meaning must be short (1–6 words) and written in Bengali script, like: দ্বিধাগ্রস্ত, রপ্তানি করা, খাত.",
  "- Give 2–4 common English synonyms and 1–3 antonyms, single words or short phrases, capitalised first letter, no explanations.",
  "- Use the most common IELTS/academic sense of the word. Never repeat the word itself in its own lists.",
  "- If a word truly has no antonym, return an empty antonyms array.",
].join("\n");

function cleanList(items: string[] | undefined, word: string, max: number): string[] {
  const seen = new Set<string>([word.toLowerCase()]);
  const out: string[] = [];
  for (const raw of items ?? []) {
    const item = raw.trim().replace(/\s+/g, " ").replace(/[.;,]+$/, "");
    const key = item.toLowerCase();
    if (!item || item.length > 40 || !/^[A-Za-z][A-Za-z' -]*$/.test(item) || seen.has(key)) continue;
    seen.add(key);
    out.push(item.charAt(0).toUpperCase() + item.slice(1));
    if (out.length === max) break;
  }
  return out;
}

/** Asks Groq for the Bengali meaning, synonyms and antonyms of an English word, and sanity-checks the reply. */
export async function generateWordEntry(word: string): Promise<GeneratedWord> {
  const raw = await groqChatJson({
    system: SYSTEM,
    prompt: JSON.stringify({ word }),
    temperature: 0.1,
    maxTokens: 1500, // headroom: the model may spend tokens on reasoning before answering
  });

  const parsed = aiSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(502, "The AI answered in an unexpected format. Please try again.");
  const data = parsed.data;

  if (!data.valid) {
    throw new ApiError(422, `"${word}" does not look like a valid English word. Please check the spelling.`);
  }

  const meaning = data.meaning?.trim() ?? "";
  if (!meaning || !BENGALI.test(meaning) || meaning.length > 120) {
    throw new ApiError(502, "The AI could not produce a clear Bengali meaning. Please try again.");
  }

  const synonyms = cleanList(data.synonyms, word, 5);
  if (synonyms.length === 0) throw new ApiError(502, "The AI could not find synonyms for this word. Please try again.");

  return { word, meaning, synonyms, antonyms: cleanList(data.antonyms, word, 4) };
}

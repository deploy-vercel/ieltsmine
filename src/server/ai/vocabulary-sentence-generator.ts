import { z } from "zod";
import { containsWord } from "@/lib/word-match";
import type { WordSentence } from "@/types/word-lab";
import { ApiError } from "../errors";
import { getGroqConfig } from "../env";
import { groqChatJson } from "./groq-client";

export const SENTENCE_COUNT = 3;
const MAX_ATTEMPTS = 2;
const BENGALI = /[\u0980-\u09FF]/;

export interface SentenceSubject {
  word: string;
  /** Bengali meaning already stored for the word – it tells the AI which sense to use. */
  meaning: string;
  synonyms: string[];
}

export interface GeneratedSentences {
  sentences: WordSentence[];
  /** The AI model that wrote them (kept for traceability). */
  model: string;
}

const aiSchema = z.object({
  sentences: z.array(z.object({ english: z.string(), bangla: z.string() })),
});

const SYSTEM = [
  "You are a senior IELTS examiner and an English–Bengali translator writing model example sentences for Bangladeshi IELTS candidates.",
  "You receive a vocabulary word (or phrase), its Bengali meaning and some synonyms.",
  'Reply ONLY with JSON: {"sentences": [{"english": "...", "bangla": "..."}, {...}, {...}]}',
  "Rules:",
  "- Write EXACTLY 3 different sentences that each use the target word in the sense given by its Bengali meaning.",
  "- Every English sentence must be IELTS standard: complete, grammatically perfect, natural, band 7+ register, 12–28 words.",
  "- Give the three sentences different contexts and structures: (1) formal academic – Writing Task 2 or Reading style; (2) clear, natural spoken English – Speaking Part 2/3 style; (3) a different topic such as education, environment, technology, health, work or society, or a report-style sentence like Writing Task 1.",
  "- Keep the target word recognisable. Use the base form when it sounds natural; adjust only tense, number or -ing/-ed endings when grammar needs it. Never replace it with a synonym.",
  "- If the word contains placeholders such as A, B, sb or sth (for example 'Attribute A to B'), replace them with real nouns.",
  "- Do not put the Bengali meaning, brackets or explanations inside the English sentences.",
  "- 'bangla' is a natural, accurate Bangla translation of the whole sentence in Bengali script (never transliteration). It must express the meaning of the target word.",
].join("\n");

/** AI models sometimes emit typographic hyphens / spaces; store plain ones so text stays searchable and consistent. */
function normalizeText(value: string): string {
  return value
    .replace(/[\u2010\u2011\u2012]/g, "-")
    .replace(/[\u00A0\u202F\u2007]/g, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, "");
}

/** Keeps only sentences that are complete, translated, on-topic and distinct. */
function cleanSentences(raw: unknown, subject: SentenceSubject): WordSentence[] {
  const parsed = aiSchema.safeParse(raw);
  if (!parsed.success) return [];

  const result: WordSentence[] = [];
  for (const item of parsed.data.sentences) {
    const english = normalizeText(item.english).trim().replace(/\s+/g, " ");
    const bangla = normalizeText(item.bangla).trim().replace(/\s+/g, " ");
    const words = english.split(" ").length;

    if (english.length < 25 || english.length > 320 || words < 8 || words > 40) continue;
    if (BENGALI.test(english)) continue;
    if (!BENGALI.test(bangla) || bangla.length > 700) continue;
    if (!containsWord(english, subject.word)) continue;
    if (result.some((s) => s.english.toLowerCase() === english.toLowerCase())) continue;

    result.push({ english, bangla });
    if (result.length === SENTENCE_COUNT) break;
  }
  return result;
}

/** Asks Groq for 3 IELTS-standard sentences with Bangla translations. Retries once if the answer is not good enough. */
export async function generateVocabularySentences(subject: SentenceSubject): Promise<GeneratedSentences> {
  const prompt = JSON.stringify({
    word: subject.word,
    bengali_meaning: subject.meaning,
    synonyms: subject.synonyms.slice(0, 4),
  });

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const raw = await groqChatJson({ system: SYSTEM, prompt, temperature: 0.5, maxTokens: 3000, timeoutMs: 40_000 });
    const sentences = cleanSentences(raw, subject);
    if (sentences.length === SENTENCE_COUNT) {
      return { sentences, model: getGroqConfig()?.model ?? "" };
    }
  }
  throw new ApiError(502, "The AI could not write 3 good sentences for this word. Please try again.");
}

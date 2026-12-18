import { generateWordEntry } from "../ai/word-generator";
import { ApiError } from "../errors";
import { findByWord, insertVocabulary } from "./repository";
import type { VocabularyEntry } from "@/types/vocabulary";

export interface AddWordResult {
  entry: VocabularyEntry;
  /** false when the word was already in the library (nothing new was written). */
  created: boolean;
}

/**
 * Adds a word: if it already exists we return it; otherwise Groq fills in the Bengali meaning,
 * synonyms and antonyms, and the result is stored in Neon.
 */
export async function addWord(rawWord: string): Promise<AddWordResult> {
  const word = rawWord.trim().replace(/\s+/g, " ").toLowerCase();

  const existing = await findByWord(word);
  if (existing) return { entry: existing, created: false };

  const generated = await generateWordEntry(word);

  const inserted = await insertVocabulary(generated);
  if (inserted) return { entry: inserted, created: true };

  // Lost a race with another request that inserted the same word.
  const raced = await findByWord(word);
  if (raced) return { entry: raced, created: false };
  throw new ApiError(500, "Could not save the word. Please try again.");
}

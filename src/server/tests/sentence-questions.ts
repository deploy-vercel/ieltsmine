import { shuffle } from "@/lib/random";
import type { VocabularyEntry } from "@/types/vocabulary";
import { norm, OPTION_COUNT } from "./choice-builders";
import type { StoredChoiceQuestion } from "./types";

/** One sentence the student saved in Word Lab. */
export interface SavedSentence {
  word: string;
  meaning: string;
  english: string;
  bangla: string;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Replaces the studied word with a blank. Returns null unless the exact word appears as a whole word. */
export function blankOut(sentence: string, word: string): string | null {
  const pattern = new RegExp(`(?<![A-Za-z])${escapeRegExp(word)}(?![A-Za-z])`, "i");
  return pattern.test(sentence) ? sentence.replace(pattern, "_____") : null;
}

/**
 * "Complete the sentence" question built from a saved IELTS sentence: the word is blanked out and the student
 * picks it from 4 options. Distractors are other words from the library, never a synonym of the answer.
 */
export function buildSentenceQuestion(
  id: string,
  saved: SavedSentence,
  vocabulary: VocabularyEntry[],
  savedWords: string[],
): StoredChoiceQuestion | null {
  const blanked = blankOut(saved.english, saved.word);
  if (!blanked) return null;

  const own = vocabulary.find((v) => norm(v.word) === norm(saved.word));
  const forbidden = new Set([norm(saved.word), ...(own ? [...own.synonyms, ...own.antonyms].map(norm) : [])]);

  const distractors: string[] = [];
  const used = new Set<string>();
  for (const candidate of shuffle([...vocabulary.map((v) => v.word), ...savedWords])) {
    const key = norm(candidate);
    if (!key || forbidden.has(key) || used.has(key)) continue;
    used.add(key);
    distractors.push(candidate);
    if (distractors.length === OPTION_COUNT - 1) break;
  }
  if (distractors.length < OPTION_COUNT - 1) return null;

  const optionNotes: Record<string, string> = {};
  for (const d of distractors) {
    optionNotes[d] = `"${d}" does not fit this sentence. The meaning needed here is "${saved.meaning}" ("${saved.word}").`;
  }

  return {
    id,
    type: "sentence",
    prompt: `Complete the sentence: “${blanked}”`,
    word: saved.word,
    options: shuffle([saved.word, ...distractors]),
    correct: saved.word,
    optionNotes,
    hint: saved.bangla,
    whyCorrect: `"${saved.word}" (${saved.meaning}) completes the sentence: “${saved.english}”`,
  };
}

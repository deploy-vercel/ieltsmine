/**
 * Finds a vocabulary word (or phrase) inside a sentence even when it is inflected:
 * "Result in" matches "resulted in", "Accelerate" matches "accelerating", "Hypothesis" matches "hypotheses".
 * Pure helpers – used by the server to validate AI sentences and by the browser to highlight the word.
 */

/** Small words that carry no meaning of their own inside a phrase ("rely ON", "attribute A TO B"). */
const FILLER = new Set(["to", "of", "in", "on", "for", "with", "from", "at", "by", "the", "and", "sb", "sth"]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stemOf(token: string): string {
  if (token.length < 4) return token;
  const stem = token.replace(/(is|e|y)$/, "");
  return stem.length >= 3 ? stem : token;
}

/** The meaningful word stems of a word or phrase, lower-cased. */
export function wordStems(word: string): string[] {
  const tokens = word
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^\p{L}'’-]/gu, ""))
    .filter((t) => t.length >= 3 && !FILLER.has(t));
  const stems = [...new Set(tokens.map(stemOf))];
  return stems.length > 0 ? stems : [word.trim().toLowerCase()].filter(Boolean);
}

/** A regular expression matching any inflected form of the word. `global` is for highlighting. */
export function wordRegex(word: string, global = false): RegExp {
  const alternatives = wordStems(word).map(escapeRegExp).join("|");
  return new RegExp(`\\b(?:${alternatives})[\\p{L}'’-]*`, global ? "giu" : "iu");
}

export function containsWord(sentence: string, word: string): boolean {
  return wordRegex(word).test(sentence);
}

export interface WordSegment {
  text: string;
  match: boolean;
}

/** Splits a sentence into plain and matching parts so the word can be highlighted. */
export function splitByWord(sentence: string, word: string): WordSegment[] {
  const segments: WordSegment[] = [];
  let last = 0;
  for (const found of sentence.matchAll(wordRegex(word, true))) {
    const start = found.index ?? 0;
    if (start > last) segments.push({ text: sentence.slice(last, start), match: false });
    segments.push({ text: found[0], match: true });
    last = start + found[0].length;
  }
  if (last < sentence.length) segments.push({ text: sentence.slice(last), match: false });
  return segments;
}

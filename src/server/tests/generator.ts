import { shuffle } from "@/lib/random";
import type { QuestionType } from "@/types/test";
import type { VocabularyEntry } from "@/types/vocabulary";
import { buildMeaning, buildRelation, list, norm } from "./choice-builders";
import { buildSentenceQuestion, type SavedSentence } from "./sentence-questions";
import type { StoredFillBlankQuestion, StoredMatchQuestion, StoredQuestion } from "./types";

export const MIN_POOL_SIZE = 4;
const MATCH_SIZE = 4;

export function maskWord(word: string): string {
  return [...word]
    .map((char, index) => {
      if (index === 0) return char.toLowerCase();
      if (char === " ") return "/";
      if (char === "-") return "-";
      return "_";
    })
    .join(" ");
}

function buildFillBlank(id: string, entry: VocabularyEntry): StoredFillBlankQuestion {
  return {
    id,
    type: "fill_blank",
    prompt: "Fill in the blank: type the word that matches these clues.",
    pattern: maskWord(entry.word),
    length: entry.word.length,
    clues: { meaning: entry.meaning, synonyms: entry.synonyms.slice(0, 3) },
    answer: entry.word,
    synonyms: entry.synonyms,
    whyCorrect: `"${entry.word}" means "${entry.meaning}"${
      entry.synonyms.length ? ` and is similar to ${list(entry.synonyms)}` : ""
    }.`,
  };
}

function buildMatch(id: string, entries: VocabularyEntry[]): StoredMatchQuestion {
  return {
    id,
    type: "match",
    prompt: "Match each word with its correct meaning.",
    pairs: entries.map((e) => ({ word: e.word, meaning: e.meaning })),
    meanings: shuffle(entries.map((e) => e.meaning)),
    whyCorrect: entries.map((e) => `"${e.word}" = ${e.meaning}`).join("; "),
  };
}

/** Endless shuffled word deck: every word is used once before any word repeats. */
class WordDeck {
  private queue: VocabularyEntry[] = [];
  constructor(private readonly pool: VocabularyEntry[]) {}

  next(): VocabularyEntry {
    if (this.queue.length === 0) this.queue = shuffle(this.pool);
    return this.queue.pop() as VocabularyEntry;
  }

  /** Takes `count` distinct words whose meanings are distinct too. */
  takeDistinct(count: number): VocabularyEntry[] {
    const taken: VocabularyEntry[] = [];
    const meanings = new Set<string>();
    for (const candidate of shuffle(this.pool)) {
      if (meanings.has(norm(candidate.meaning))) continue;
      meanings.add(norm(candidate.meaning));
      taken.push(candidate);
      if (taken.length === count) break;
    }
    return taken;
  }
}

/** Spreads question types evenly, then shuffles their order. */
function planTypes(count: number, poolSize: number, hasSentences: boolean): QuestionType[] {
  const rotation: QuestionType[] = ["meaning", "synonym", "antonym", "fill_blank", "match"];
  if (hasSentences) rotation.push("sentence");
  const allowed = poolSize >= MATCH_SIZE * 2 ? rotation : rotation.filter((t) => t !== "match");
  return shuffle(Array.from({ length: count }, (_, i) => allowed[i % allowed.length]));
}

/** Endless shuffled deck of saved sentences, so each one is used before any repeats. */
class SentenceDeck {
  private queue: SavedSentence[] = [];
  constructor(
    private readonly all: SavedSentence[],
    readonly words: string[],
  ) {}
  next(): SavedSentence {
    if (this.queue.length === 0) this.queue = shuffle(this.all);
    return this.queue.pop() as SavedSentence;
  }
}

function buildOne(
  type: QuestionType,
  id: string,
  deck: WordDeck,
  pool: VocabularyEntry[],
  sentences: SentenceDeck | null,
): StoredQuestion | null {
  if (type === "sentence") {
    if (!sentences) return null;
    // Some sentences cannot be blanked (e.g. an inflected word), so try several.
    for (let attempt = 0; attempt < 10; attempt++) {
      const question = buildSentenceQuestion(id, sentences.next(), pool, sentences.words);
      if (question) return question;
    }
    return null;
  }
  if (type === "match") {
    const entries = deck.takeDistinct(MATCH_SIZE);
    return entries.length === MATCH_SIZE ? buildMatch(id, entries) : null;
  }
  // Several attempts: some words have no synonyms/antonyms, so we try another word.
  for (let attempt = 0; attempt < 15; attempt++) {
    const entry = deck.next();
    const others = pool.filter((p) => p.id !== entry.id);
    const question =
      type === "fill_blank"
        ? buildFillBlank(id, entry)
        : type === "meaning"
          ? buildMeaning(id, entry, others)
          : buildRelation(type, id, entry, others);
    if (question) return question;
  }
  return null;
}

/** `savedSentences` are the student's Word Lab sentences; when present they add "complete the sentence" questions. */
export function generateQuestions(
  pool: VocabularyEntry[],
  count: number,
  savedSentences: SavedSentence[] = [],
): StoredQuestion[] {
  const deck = new WordDeck(pool);
  const sentences =
    savedSentences.length > 0 ? new SentenceDeck(savedSentences, [...new Set(savedSentences.map((s) => s.word))]) : null;
  const questions: StoredQuestion[] = [];

  planTypes(count, pool.length, sentences !== null).forEach((plannedType, index) => {
    const id = `q${index + 1}`;
    // Fallback to a meaning question so the requested number of questions is always produced.
    const question = buildOne(plannedType, id, deck, pool, sentences) ?? buildOne("meaning", id, deck, pool, null);
    if (question) questions.push(question);
  });

  return questions;
}

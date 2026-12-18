import { pick, shuffle } from "@/lib/random";
import type { VocabularyEntry } from "@/types/vocabulary";
import type { StoredChoiceQuestion } from "./types";

export const OPTION_COUNT = 4;

export const norm = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
export const list = (items: string[], max = 3) => items.slice(0, max).join(", ");

interface Candidate {
  text: string;
  note: string;
}

/** Picks distinct distractors (case-insensitive), skipping anything equal to the correct answer. */
function chooseDistractors(correct: string, candidates: Candidate[], count: number): Candidate[] {
  const used = new Set<string>([norm(correct)]);
  const chosen: Candidate[] = [];
  for (const candidate of candidates) {
    const key = norm(candidate.text);
    if (!key || used.has(key)) continue;
    used.add(key);
    chosen.push(candidate);
    if (chosen.length === count) break;
  }
  return chosen;
}

function finishChoice(
  base: Pick<StoredChoiceQuestion, "id" | "type" | "prompt" | "word" | "whyCorrect">,
  correct: string,
  distractors: Candidate[],
): StoredChoiceQuestion | null {
  if (distractors.length < OPTION_COUNT - 1) return null;
  const optionNotes: Record<string, string> = {};
  for (const d of distractors) optionNotes[d.text] = d.note;
  return {
    ...base,
    options: shuffle([correct, ...distractors.map((d) => d.text)]),
    correct,
    optionNotes,
  };
}

export function buildMeaning(
  id: string,
  entry: VocabularyEntry,
  others: VocabularyEntry[],
): StoredChoiceQuestion | null {
  const candidates = shuffle(others).map<Candidate>((o) => ({
    text: o.meaning,
    note: `"${o.meaning}" is the meaning of "${o.word}", not "${entry.word}".`,
  }));
  const similar = entry.synonyms.length ? ` Similar words: ${list(entry.synonyms)}.` : "";
  return finishChoice(
    {
      id,
      type: "meaning",
      word: entry.word,
      prompt: `What is the meaning of “${entry.word}”?`,
      whyCorrect: `"${entry.word}" means "${entry.meaning}" in Bengali.${similar}`,
    },
    entry.meaning,
    chooseDistractors(entry.meaning, candidates, OPTION_COUNT - 1),
  );
}

export function buildRelation(
  kind: "synonym" | "antonym",
  id: string,
  entry: VocabularyEntry,
  others: VocabularyEntry[],
): StoredChoiceQuestion | null {
  const own = kind === "synonym" ? entry.synonyms : entry.antonyms;
  const opposite = kind === "synonym" ? entry.antonyms : entry.synonyms;
  if (own.length === 0) return null;

  const correct = pick(own);
  const forbidden = new Set([...own, ...opposite].map(norm));

  // A "tempting" distractor from the opposite list teaches the difference between synonym and antonym.
  const tempting: Candidate[] = shuffle(opposite)
    .slice(0, 1)
    .map((text) => ({
      text,
      note:
        kind === "synonym"
          ? `"${text}" is the opposite of "${entry.word}" – it is an antonym, not a synonym.`
          : `"${text}" means almost the same as "${entry.word}" – it is a synonym, not an antonym.`,
    }));

  const fromOthers: Candidate[] = [];
  for (const other of shuffle(others)) {
    const pool = (kind === "synonym" ? other.synonyms : other.antonyms).filter((t) => !forbidden.has(norm(t)));
    if (pool.length === 0) continue;
    const text = pick(pool);
    fromOthers.push({
      text,
      note:
        kind === "synonym"
          ? `"${text}" is a synonym of "${other.word}", not of "${entry.word}".`
          : `"${text}" is an antonym of "${other.word}", not of "${entry.word}".`,
    });
  }

  const otherOwn = list(own.filter((s) => s !== correct));
  const whyCorrect =
    kind === "synonym"
      ? `"${correct}" is a synonym of "${entry.word}" – both mean "${entry.meaning}".${
          otherOwn ? ` Other synonyms: ${otherOwn}.` : ""
        }`
      : `"${correct}" is an antonym of "${entry.word}" – it has the opposite meaning (${entry.word} = "${entry.meaning}").`;

  return finishChoice(
    { id, type: kind, word: entry.word, prompt: `Choose the ${kind} of “${entry.word}”.`, whyCorrect },
    correct,
    chooseDistractors(correct, [...tempting, ...fromOthers], OPTION_COUNT - 1),
  );
}

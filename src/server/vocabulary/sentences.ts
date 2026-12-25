import { query } from "../db/client";
import { generateVocabularySentences } from "../ai/vocabulary-sentence-generator";
import { ApiError } from "../errors";
import { findById } from "./repository";
import type { VocabularySentence, VocabularySentencesResult } from "@/types/vocabulary";

interface SentenceRow {
  sentences: VocabularySentence[] | string | null;
}

function parseSentences(value: SentenceRow["sentences"]): VocabularySentence[] {
  const list = typeof value === "string" ? (JSON.parse(value) as unknown) : value;
  if (!Array.isArray(list)) return [];
  return list
    .filter((s): s is VocabularySentence => typeof s?.english === "string" && typeof s?.bangla === "string")
    .map((s) => ({ english: s.english, bangla: s.bangla }));
}

/** Sentences already saved for a word, or null when none exist yet. Never calls the AI. */
export async function getSavedVocabularySentences(vocabularyId: number): Promise<VocabularySentence[] | null> {
  const rows = await query<SentenceRow>("SELECT sentences FROM vocabulary_sentences WHERE vocabulary_id = $1", [
    vocabularyId,
  ]);
  if (!rows[0]) return null;
  const sentences = parseSentences(rows[0].sentences);
  return sentences.length > 0 ? sentences : null;
}

/** Two students (or a double click) asking for the same word at once must trigger only ONE AI call. */
const inFlight = new Map<number, Promise<VocabularySentence[]>>();

async function generateAndSave(vocabularyId: number): Promise<VocabularySentence[]> {
  const entry = await findById(vocabularyId);
  if (!entry) throw new ApiError(404, "This word could not be found.");

  const generated = await generateVocabularySentences({
    word: entry.word,
    meaning: entry.meaning,
    synonyms: entry.synonyms,
  });

  // First writer wins; if another instance saved meanwhile, we return theirs so everyone sees the same sentences.
  const rows = await query<SentenceRow>(
    `INSERT INTO vocabulary_sentences (vocabulary_id, sentences, model)
     VALUES ($1, $2::jsonb, $3)
     ON CONFLICT (vocabulary_id) DO NOTHING
     RETURNING sentences`,
    [vocabularyId, JSON.stringify(generated.sentences), generated.model],
  );
  if (rows[0]) return parseSentences(rows[0].sentences);

  const saved = await getSavedVocabularySentences(vocabularyId);
  if (saved) return saved;
  throw new ApiError(500, "Could not save the sentences. Please try again.");
}

/**
 * Returns the saved sentences for a word. Only when none are saved does it ask the AI,
 * save the answer, and return it – so the AI is called at most once per word.
 * `beforeGenerate` runs only on that slow path (used for rate limiting; cached reads are free).
 */
export async function getOrCreateVocabularySentences(
  vocabularyId: number,
  beforeGenerate?: () => void,
): Promise<VocabularySentencesResult> {
  const saved = await getSavedVocabularySentences(vocabularyId);
  if (saved) return { sentences: saved, created: false };

  const running = inFlight.get(vocabularyId);
  if (running) return { sentences: await running, created: false };

  beforeGenerate?.();
  const job = generateAndSave(vocabularyId).finally(() => inFlight.delete(vocabularyId));
  inFlight.set(vocabularyId, job);
  return { sentences: await job, created: true };
}

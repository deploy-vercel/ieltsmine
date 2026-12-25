"use client";

import { useRef, useState } from "react";
import { SpeakButton } from "@/components/ui/speak-button";
import { fetchVocabularySentences } from "@/lib/api-client";
import { splitByWord } from "@/lib/word-match";
import type { VocabularySentence } from "@/types/vocabulary";

interface Props {
  wordId: number;
  word: string;
}

function Highlighted({ sentence, word }: { sentence: string; word: string }) {
  return (
    <>
      {splitByWord(sentence, word).map((part, i) =>
        part.match ? (
          <mark key={i} className="rounded bg-ore-100 px-0.5 font-semibold text-ink-900">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

/**
 * "Make sentences" for one vocabulary word. The first request for a word asks the AI and saves the answer;
 * every later request (any student, any time) is answered from the database.
 */
export function VocabularySentences({ wordId, word }: Props) {
  const [sentences, setSentences] = useState<VocabularySentence[] | null>(null);
  const [fresh, setFresh] = useState(false);
  const [visible, setVisible] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requesting = useRef(false);

  async function load() {
    if (sentences) {
      setVisible((v) => !v);
      return;
    }
    if (requesting.current) return;
    requesting.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await fetchVocabularySentences(wordId);
      setSentences(result.sentences);
      setFresh(result.created);
      setVisible(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load sentences. Please try again.");
    } finally {
      requesting.current = false;
      setBusy(false);
    }
  }

  const label = busy
    ? "Writing sentences…"
    : sentences
      ? visible
        ? "Hide example sentences"
        : "Show example sentences"
      : "Make example sentences";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-ore-600">Example sentences</h4>
        {sentences && visible && (
          <span className="rounded-full bg-ink-900/5 px-2.5 py-0.5 text-[11px] font-semibold text-ink-500">
            {fresh ? "New · saved for next time" : "Saved"}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={load}
        disabled={busy}
        aria-expanded={sentences ? visible : undefined}
        className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border-2 border-ink-900/15 bg-white px-4 py-1.5 text-sm font-semibold text-ink-900 transition-colors hover:border-gem-500 hover:text-gem-700 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
      >
        <span aria-hidden="true">{busy ? "⏳" : "✍️"}</span>
        {label}
      </button>

      {busy && (
        <div className="mt-3 space-y-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      )}
      {busy && (
        <p className="mt-2 text-xs text-ink-500" aria-live="polite">
          Writing 3 IELTS sentences with Bangla – this happens only once for each word.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-ruby-200 bg-ruby-50 px-3 py-2 text-sm text-ruby-700">
          {error}
        </p>
      )}

      {sentences && visible && (
        <ol className="mt-3 space-y-3">
          {sentences.map((sentence, index) => (
            <li key={index} className="rounded-xl border border-ink-900/8 bg-paper p-3.5">
              <div className="flex items-start gap-3">
                <span
                  className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gem-500 text-xs font-bold text-white"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[15px] leading-relaxed text-ink-900">
                    <Highlighted sentence={sentence.english} word={word} />
                  </p>
                  <p className="bn mt-1.5 break-words text-[15px] leading-relaxed text-gem-700">{sentence.bangla}</p>
                </div>
                <SpeakButton
                  text={sentence.english}
                  label={`Hear example sentence ${index + 1} for ${word}`}
                  className="-mr-1 -mt-1 h-9 w-9 text-base"
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

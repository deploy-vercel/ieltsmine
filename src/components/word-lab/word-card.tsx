"use client";

import { useState } from "react";
import { SpeakButton } from "@/components/ui/speak-button";
import { cn } from "@/lib/cn";
import { speak } from "@/lib/speak";
import type { WordLabEntry } from "@/types/word-lab";


/** Highlights the studied word inside an example sentence (matches inflections via a stem). */
function Highlighted({ text, word }: { text: string; word: string }) {
  const first = word.split(" ")[0];
  const stem = first.slice(0, Math.max(3, first.length - 3)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(\\b${stem}\\w*)`, "i"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-ore-100 px-0.5 font-bold text-ink-900">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

interface WordCardProps {
  entry: WordLabEntry;
  defaultOpen?: boolean;
  onDelete?: (entry: WordLabEntry) => void;
}

export function WordCard({ entry, defaultOpen = false, onDelete }: WordCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [confirming, setConfirming] = useState(false);
  const panelId = `word-${entry.id}`;

  return (
    <article className="animate-rise rounded-2xl border border-ink-900/8 bg-white shadow-card">
      <div className="flex items-start gap-2 p-4 sm:p-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-start justify-between gap-3 rounded-xl text-left"
        >
          <span className="min-w-0">
            <span className="block break-words font-display text-2xl font-bold capitalize leading-tight">{entry.word}</span>
            <span className="bn mt-1.5 block text-lg font-semibold leading-snug text-gem-600">{entry.meaning}</span>
          </span>
          <span
            className={cn(
              "mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900/5 text-ink-700 transition-transform duration-300",
              open && "rotate-180 bg-gem-50 text-gem-700",
            )}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
        <SpeakButton text={entry.word} label={`Hear how to say ${entry.word}`} slow />
      </div>

      <div id={panelId} className={cn("grid transition-all duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <ol className="space-y-4 border-t border-ink-900/5 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
            {entry.sentences.map((sentence, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gem-500 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-base font-medium leading-relaxed text-ink-900">
                    <Highlighted text={sentence.english} word={entry.word} />
                    <button
                      type="button"
                      onClick={() => speak(sentence.english)}
                      aria-label="Listen to this sentence"
                      className="ml-1 inline-grid h-9 w-9 place-items-center align-middle text-sm opacity-70 hover:opacity-100"
                    >
                      🔊
                    </button>
                  </p>
                  <p className="bn mt-1 text-base leading-relaxed text-ink-500">{sentence.bangla}</p>
                </div>
              </li>
            ))}
          </ol>
          {onDelete && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-ink-900/5 px-4 py-2 text-xs text-ink-400 sm:px-5 sm:py-3">
              <span>Added {new Date(entry.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
              {confirming ? (
                <span className="flex items-center gap-3">
                  <button type="button" onClick={() => onDelete(entry)} className="min-h-10 font-bold text-ruby-700 hover:underline">
                    Yes, remove
                  </button>
                  <button type="button" onClick={() => setConfirming(false)} className="min-h-10 font-semibold hover:underline">
                    Cancel
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirming(true)} className="min-h-10 font-semibold hover:text-ruby-700">
                  Remove
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

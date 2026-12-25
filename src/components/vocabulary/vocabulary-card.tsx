"use client";

import { useState } from "react";
import { SpeakButton } from "@/components/ui/speak-button";
import { VocabularySentences } from "@/components/vocabulary/vocabulary-sentences";
import { cn } from "@/lib/cn";
import type { VocabularyEntry } from "@/types/vocabulary";

function Chips({ items, tone }: { items: string[]; tone: "gem" | "ruby" }) {
  if (items.length === 0) return <p className="text-sm text-ink-400">None listed</p>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "rounded-md px-2.5 py-1 text-sm font-medium",
            tone === "gem" ? "bg-gem-50 text-gem-700" : "bg-ruby-50 text-ruby-700",
          )}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function VocabularyCard({
  entry,
  index,
  defaultOpen = false,
}: {
  entry: VocabularyEntry;
  index: number;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = `vocab-${entry.id}`;

  return (
    <article
      className="animate-rise rounded-2xl border border-ink-900/8 bg-white shadow-card transition-shadow duration-300 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
    >
      <div className="flex items-start gap-2 p-4 sm:p-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-start justify-between gap-3 rounded-xl text-left"
        >
          <span className="min-w-0">
            <span className="block break-words font-display text-2xl font-bold capitalize leading-tight text-ink-900">
              {entry.word}
            </span>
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

      <div
        id={panelId}
        className={cn("grid transition-all duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 border-t border-ink-900/5 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
            <div>
              <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gem-600">Synonyms</h4>
              <Chips items={entry.synonyms} tone="gem" />
            </div>
            <div>
              <h4 className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ruby-500">Antonyms</h4>
              <Chips items={entry.antonyms} tone="ruby" />
            </div>
            <div className="border-t border-ink-900/5 pt-4">
              <VocabularySentences wordId={entry.id} word={entry.word} />
            </div>
          </div>
        </div>
      </div>

      {!open && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-ink-900/5 px-4 py-3 text-xs text-ink-500 sm:px-5">
          <span>
            <b className="text-gem-700">{entry.synonyms.length}</b> synonyms
          </span>
          <span>
            <b className="text-ruby-500">{entry.antonyms.length}</b> antonyms
          </span>
        </div>
      )}
    </article>
  );
}

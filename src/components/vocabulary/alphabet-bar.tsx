"use client";

import { cn } from "@/lib/cn";
import type { LetterCount } from "@/types/vocabulary";

const ALPHABET = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

interface AlphabetBarProps {
  counts: LetterCount[];
  selected: string | null;
  onSelect: (letter: string | null) => void;
}

export function AlphabetBar({ counts, selected, onSelect }: AlphabetBarProps) {
  const available = new Map(counts.map((c) => [c.letter, c.count]));

  return (
    <div
      className="-mx-4 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-width:thin] sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0"
      role="group"
      aria-label="Filter words by letter"
    >
      <div className="flex min-w-max gap-1.5 sm:min-w-0 sm:flex-wrap">
        <button
          type="button"
          onClick={() => onSelect(null)}
          aria-pressed={selected === null}
          className={cn(
            "h-10 shrink-0 rounded-lg px-3.5 text-sm font-bold transition-colors",
            selected === null ? "bg-ink-900 text-white" : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-ink-900/5",
          )}
        >
          All
        </button>
        {ALPHABET.map((letter) => {
          const count = available.get(letter) ?? 0;
          const active = selected === letter;
          return (
            <button
              key={letter}
              type="button"
              disabled={count === 0}
              onClick={() => onSelect(active ? null : letter)}
              aria-pressed={active}
              title={count ? `${count} word${count === 1 ? "" : "s"}` : "No words"}
              className={cn(
                "h-10 w-10 shrink-0 rounded-lg text-sm font-bold transition-colors",
                active
                  ? "bg-gem-500 text-white shadow-card"
                  : count
                    ? "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50 hover:text-gem-700"
                    : "cursor-not-allowed bg-transparent text-ink-200",
              )}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { WordCard } from "@/components/word-lab/word-card";
import { cn } from "@/lib/cn";
import type { WordLabEntry } from "@/types/word-lab";

type Sort = "newest" | "az";

interface SavedWordsProps {
  items: WordLabEntry[];
  loading: boolean;
  loadError: string | null;
  onRetry: () => void;
  onDelete: (entry: WordLabEntry) => void;
}

const chip = (active: boolean) =>
  cn(
    "h-10 min-w-10 shrink-0 rounded-lg px-2.5 text-sm font-bold",
    active ? "bg-gem-500 text-white" : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50",
  );

export function SavedWords({ items, loading, loadError, onRetry, onDelete }: SavedWordsProps) {
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [letter, setLetter] = useState<string | null>(null);

  const letters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const l = item.word.charAt(0).toUpperCase();
      counts.set(l, (counts.get(l) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [items]);

  const visible = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    const list = items.filter((item) => {
      if (letter && item.word.charAt(0).toUpperCase() !== letter) return false;
      if (!needle) return true;
      return (
        item.word.toLowerCase().includes(needle) ||
        item.meaning.includes(needle) ||
        item.sentences.some((s) => s.english.toLowerCase().includes(needle))
      );
    });
    return sort === "az" ? [...list].sort((a, b) => a.word.localeCompare(b.word)) : list;
  }, [items, filter, letter, sort]);

  return (
    <section aria-labelledby="saved-heading">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="saved-heading" className="font-display text-2xl font-bold sm:text-3xl">
            My word list
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {loading ? "Loading…" : `${items.length} saved ${items.length === 1 ? "word" : "words"}`}
            {!loading && visible.length !== items.length ? ` · showing ${visible.length}` : ""}
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search word, meaning or sentence…"
            aria-label="Search saved words"
            className="h-11 w-full rounded-xl border-2 border-ink-900/10 bg-white px-4 text-base outline-none focus:border-gem-500 sm:w-72 sm:text-sm"
          />
          <div className="flex rounded-xl border-2 border-ink-900/10 bg-white p-1" role="group" aria-label="Sort">
            {(["newest", "az"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSort(value)}
                aria-pressed={sort === value}
                className={cn(
                  "min-h-10 flex-1 rounded-lg px-4 text-sm font-semibold transition-colors sm:flex-none",
                  sort === value ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
                )}
              >
                {value === "newest" ? "Newest" : "A–Z"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {letters.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by letter">
          <button type="button" onClick={() => setLetter(null)} aria-pressed={letter === null} className={chip(letter === null)}>
            All
          </button>
          {letters.map(([l, count]) => (
            <button
              key={l}
              type="button"
              onClick={() => setLetter(letter === l ? null : l)}
              aria-pressed={letter === l}
              title={`${count} ${count === 1 ? "word" : "words"}`}
              className={chip(letter === l)}
            >
              {l}
            </button>
          ))}
        </div>
      )}

      {loadError && (
        <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ore-300 bg-ore-100 p-4 text-sm">
          <span className="font-semibold">{loadError}</span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-ink-900/10 p-6 text-center sm:p-10">
          <p className="text-4xl" aria-hidden="true">
            🪨
          </p>
          <p className="mt-3 font-display text-xl font-semibold">{items.length === 0 ? "No words yet" : "No words match your search"}</p>
          <p className="mt-1 text-sm text-ink-500">
            {items.length === 0 ? "Type a word above and your first gem will appear here." : "Try a different word or clear the filters."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
          {visible.map((entry) => (
            <WordCard key={entry.id} entry={entry} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}

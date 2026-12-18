"use client";

import { useEffect, useState } from "react";
import { WORD_ADDED_EVENT } from "@/components/vocabulary/add-word-button";
import { AlphabetBar } from "@/components/vocabulary/alphabet-bar";
import { useVocabulary } from "@/components/vocabulary/use-vocabulary";
import { VocabularyCard } from "@/components/vocabulary/vocabulary-card";
import { Button } from "@/components/ui/button";
import type { LetterCount } from "@/types/vocabulary";

export function VocabularyBrowser({ letterCounts }: { letterCounts: LetterCount[] }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const { items, total, hasMore, loading, loadingMore, error, loadMore, retry } = useVocabulary(query, letter);

  // When a word is added, jump to it so the student sees it straight away.
  useEffect(() => {
    const onAdded = (event: Event) => {
      const word = (event as CustomEvent<string>).detail;
      setInput(word);
      setQuery(word);
      setLetter(null);
      retry();
    };
    window.addEventListener(WORD_ADDED_EVENT, onAdded);
    return () => window.removeEventListener(WORD_ADDED_EVENT, onAdded);
  }, [retry]);

  // Debounce the search box.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input.trim()), 300);
    return () => clearTimeout(timer);
  }, [input]);

  const filtered = query !== "" || letter !== null;

  return (
    <div>
      <div className="rounded-2xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-5">
        <label htmlFor="vocab-search" className="sr-only">
          Search vocabulary
        </label>
        <div className="relative">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="vocab-search"
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={100}
            placeholder="Search a word, meaning, synonym or antonym…"
            className="bn h-12 w-full min-w-0 rounded-xl border-2 border-ink-900/10 bg-paper pl-12 pr-4 text-base outline-none transition-colors placeholder:text-ink-400 focus:border-gem-500 focus:bg-white"
          />
        </div>
        <div className="mt-4">
          <AlphabetBar counts={letterCounts} selected={letter} onSelect={setLetter} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-ink-500 sm:mt-6" aria-live="polite">
        <p>
          {loading ? (
            "Loading words…"
          ) : (
            <>
              Showing <b className="text-ink-900">{items.length}</b> of <b className="text-ink-900">{total}</b> word
              {total === 1 ? "" : "s"}
              {letter && (
                <>
                  {" "}
                  starting with <b className="text-ink-900">{letter}</b>
                </>
              )}
              {query && (
                <>
                  {" "}
                  matching “<b className="text-ink-900">{query}</b>”
                </>
              )}
            </>
          )}
        </p>
        {filtered && !loading && (
          <button
            type="button"
            className="shrink-0 py-1 font-semibold text-gem-700 underline underline-offset-4"
            onClick={() => {
              setInput("");
              setLetter(null);
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-ruby-200 bg-ruby-50 p-5 text-ruby-700">
          <p className="font-semibold">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={retry}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {!error && items.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-ink-200 bg-white p-6 text-center sm:p-12">
              <p className="font-display text-2xl font-semibold">No words found</p>
              <p className="mt-2 text-ink-500">
                {filtered
                  ? "Try a different spelling or clear your filters."
                  : "Vocabulary has not been imported yet. Run `npm run db:setup`."}
              </p>
            </div>
          )}
          <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((entry, index) => (
              <VocabularyCard key={entry.id} entry={entry} index={index} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-10 text-center">
              <Button variant="dark" size="lg" onClick={loadMore} disabled={loadingMore} className="w-full sm:w-auto">
                {loadingMore ? "Loading…" : `Load more words (${total - items.length} left)`}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

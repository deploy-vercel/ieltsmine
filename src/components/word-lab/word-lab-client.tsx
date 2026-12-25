"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SavedWords } from "@/components/word-lab/saved-words";
import { WordCard } from "@/components/word-lab/word-card";
import { addWordLab, deleteWordLab, fetchWordLab } from "@/lib/api-client";
import { useLoadedList } from "@/lib/use-loaded-list";
import type { WordLabEntry } from "@/types/word-lab";

const WORD_PATTERN = /^[A-Za-z][A-Za-z' -]*$/;
const loadWords = () => fetchWordLab().then((r) => r.items);

export function WordLabClient() {
  const list = useLoadedList<WordLabEntry>(loadWords, "Could not load your words.");
  const { items, loading, update, reload } = list;
  const [actionError, setActionError] = useState<string | null>(null);
  const loadError = actionError ?? list.error;

  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latest, setLatest] = useState<{ entry: WordLabEntry; created: boolean } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = word.trim();
    if (value.length < 2) return setError("Enter a word with at least 2 letters.");
    if (!WORD_PATTERN.test(value)) return setError("Use English letters only (spaces, hyphens and apostrophes are allowed).");

    setError(null);
    setLatest(null);
    setBusy(true);
    try {
      const result = await addWordLab(value);
      setLatest(result);
      update((prev) => [result.entry, ...prev.filter((p) => p.id !== result.entry.id)]);
      setWord("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add this word.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  async function remove(entry: WordLabEntry) {
    try {
      await deleteWordLab(entry.id);
      setActionError(null);
      update((prev) => prev.filter((p) => p.id !== entry.id));
      setLatest((prev) => (prev?.entry.id === entry.id ? null : prev));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not remove this word.");
    }
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:p-8">
        <form onSubmit={submit}>
          <label htmlFor="lab-word" className="block text-sm font-bold">
            Type any English word
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              ref={inputRef}
              id="lab-word"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={busy}
              placeholder="e.g. mitigate"
              className="h-14 w-full min-w-0 rounded-xl sm:flex-1 border-2 border-ink-900/10 bg-paper px-4 text-lg font-semibold outline-none sm:text-xl focus:border-gem-500 focus:bg-white disabled:opacity-60"
            />
            <Button type="submit" variant="primary" size="lg" disabled={busy || word.trim().length < 2}>
              {busy ? "Working…" : "Find & save"}
            </Button>
          </div>
          <p className="mt-3 text-sm text-ink-500">
            AI finds the Bangla meaning and writes 3 IELTS-standard sentences with Bangla translations. Everything is saved below.
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
              {error}
            </p>
          )}
          {busy && (
            <p role="status" className="mt-4 flex items-center gap-3 text-sm font-semibold text-ink-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
              AI is writing your meaning and sentences…
            </p>
          )}
        </form>

        {latest && (
          <div className="mt-6">
            <p role="status" className="mb-3 rounded-xl bg-gem-50 px-4 py-3 text-sm font-semibold text-gem-700">
              {latest.created ? "✨ Saved! Here are your meaning and 3 sentences." : "You already saved this word – here it is."}
            </p>
            <WordCard key={latest.entry.id} entry={latest.entry} defaultOpen />
          </div>
        )}
      </section>

      <SavedWords items={items} loading={loading} loadError={loadError} onRetry={() => {
          setActionError(null);
          reload();
        }} onDelete={remove} />
    </div>
  );
}

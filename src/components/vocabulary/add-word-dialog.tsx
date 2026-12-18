"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { VocabularyCard } from "@/components/vocabulary/vocabulary-card";
import { addWord } from "@/lib/api-client";
import type { VocabularyEntry } from "@/types/vocabulary";

const WORD_PATTERN = /^[A-Za-z][A-Za-z' -]*$/;

interface AddWordDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called after a word was saved (or already existed) so the list can refresh and show it. */
  onAdded: (entry: VocabularyEntry) => void;
}

export function AddWordDialog({ open, onClose, onAdded }: AddWordDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ entry: VocabularyEntry; created: boolean } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function reset() {
    setWord("");
    setError(null);
    setSaved(null);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = word.trim();
    if (value.length < 2) return setError("Enter a word with at least 2 letters.");
    if (!WORD_PATTERN.test(value)) return setError("Use English letters only (spaces, hyphens and apostrophes are allowed).");

    setError(null);
    setBusy(true);
    try {
      const result = await addWord(value);
      setSaved(result);
      onAdded(result.entry);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add this word.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={() => {
        reset();
        onClose();
      }}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      className="m-auto max-h-[92dvh] w-[min(94vw,34rem)] overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 shadow-lift backdrop:bg-ink-950/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gem-600">Grow your library</p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Add a new word</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-ink-900/5">
            ✕
          </button>
        </div>

        {saved ? (
          <div className="mt-6">
            <p role="status" className="rounded-xl bg-gem-50 px-4 py-3 text-sm font-semibold text-gem-700">
              {saved.created
                ? "✨ Added! AI found the meaning, synonyms and antonyms and saved them."
                : "This word is already in your library – here it is."}
            </p>
            <div className="mt-4">
              <VocabularyCard entry={saved.entry} index={0} defaultOpen />
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={onClose}>
                Done
              </Button>
              <Button variant="gold" onClick={reset}>
                Add another word
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4">
            <p className="text-sm text-ink-500">
              Type any English word. AI will find its Bengali meaning, synonyms and antonyms, then save it to the library.
            </p>
            <label htmlFor="new-word" className="mt-5 block text-sm font-bold">
              English word
            </label>
            <input
              id="new-word"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={busy}
              placeholder="e.g. meticulous"
              className="mt-2 h-14 w-full rounded-xl border-2 border-ink-900/10 bg-paper px-4 text-lg font-semibold sm:text-xl outline-none focus:border-gem-500 focus:bg-white disabled:opacity-60"
            />
            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
                {error}
              </p>
            )}
            {busy && (
              <p role="status" className="mt-4 flex items-center gap-3 text-sm font-semibold text-ink-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
                AI is looking up your word…
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={busy || word.trim().length < 2}>
                {busy ? "Adding…" : "Add with AI"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}

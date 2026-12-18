"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SavedTranslations } from "@/components/translation/saved-translations";
import { VersionList } from "@/components/translation/version-card";
import { deleteSavedTranslation, fetchSavedTranslations, generateTranslation, saveTranslation } from "@/lib/api-client";
import { useLoadedList } from "@/lib/use-loaded-list";
import type { GeneratedTranslation, SavedTranslation } from "@/types/translation";

const MAX = 600;
const BENGALI = /[\u0980-\u09FF]/;
const loadSaved = () => fetchSavedTranslations().then((r) => r.items);

export function TranslationStudio() {
  const list = useLoadedList<SavedTranslation>(loadSaved, "Could not load your saved translations.");
  const { items, loading, update, reload } = list;
  const [actionError, setActionError] = useState<string | null>(null);

  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"translate" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedTranslation | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);

  async function translate(event: React.FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (value.length < 2) return setError("Write some Bangla text first.");
    if (!BENGALI.test(value)) return setError("Please write in Bangla (Bengali script).");

    setError(null);
    setResult(null);
    setSavedId(null);
    setBusy("translate");
    try {
      setResult((await generateTranslation(value)).translation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not translate this text.");
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    if (!result) return;
    setError(null);
    setBusy("save");
    try {
      const { item } = await saveTranslation(result);
      setSavedId(item.id);
      update((prev) => [item, ...prev.filter((p) => p.id !== item.id)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this translation.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(item: SavedTranslation) {
    try {
      await deleteSavedTranslation(item.id);
      setActionError(null);
      update((prev) => prev.filter((p) => p.id !== item.id));
      setSavedId((prev) => (prev === item.id ? null : prev));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not remove this translation.");
    }
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:p-8">
        <form onSubmit={translate}>
          <label htmlFor="bangla-text" className="block text-sm font-bold">
            Write your Bangla text
          </label>
          <textarea
            id="bangla-text"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX))}
            rows={4}
            disabled={busy !== null}
            spellCheck={false}
            placeholder="এখানে বাংলায় লিখুন… যেমন: প্রযুক্তি আমাদের জীবনকে সহজ করেছে।"
            className="bn mt-2 w-full min-w-0 resize-y rounded-xl border-2 border-ink-900/10 bg-paper p-3 text-lg leading-relaxed outline-none focus:border-gem-500 focus:bg-white disabled:opacity-60 sm:p-4 sm:text-xl"
          />
          <div className="mt-2 flex items-start justify-between gap-3 text-xs text-ink-500">
            <span>You get Beginner, Medium and Advanced IELTS English.</span>
            <span className="shrink-0">
              {text.length}/{MAX}
            </span>
          </div>
          <div className="mt-4">
            <Button type="submit" variant="gold" size="lg" disabled={busy !== null || text.trim().length < 2} className="w-full sm:w-auto">
              {busy === "translate" ? "Translating…" : "Translate"}
            </Button>
          </div>
          {busy === "translate" && (
            <p role="status" className="mt-4 flex items-center gap-3 text-sm font-semibold text-ink-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
              AI is writing three levels of English…
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
              {error}
            </p>
          )}
        </form>

        {result && (
          <div className="mt-8 animate-rise">
            <p className="bn break-words rounded-2xl bg-gem-50 p-4 text-lg font-semibold leading-relaxed text-ink-900 sm:p-5 sm:text-xl">{result.bangla}</p>
            <VersionList versions={result} className="mt-4" />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {savedId === null ? (
                <Button variant="primary" onClick={() => void save()} disabled={busy !== null}>
                  {busy === "save" ? "Saving…" : "💾 Save for translation test"}
                </Button>
              ) : (
                <p role="status" className="rounded-xl bg-gem-50 px-4 py-2.5 text-sm font-semibold text-gem-700">
                  ✅ Saved! It will appear in your Translation test.
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {actionError && (
        <p role="alert" className="rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          {actionError}
        </p>
      )}
      <SavedTranslations
        items={items}
        loading={loading}
        loadError={list.error}
        onRetry={() => {
          setActionError(null);
          reload();
        }}
        onDelete={remove}
      />
    </div>
  );
}

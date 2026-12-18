"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { VersionList } from "@/components/translation/version-card";
import { cn } from "@/lib/cn";
import type { SavedTranslation } from "@/types/translation";

interface SavedTranslationsProps {
  items: SavedTranslation[];
  loading: boolean;
  loadError: string | null;
  onRetry: () => void;
  onDelete: (item: SavedTranslation) => void;
}

function SavedCard({ item, onDelete }: { item: SavedTranslation; onDelete: (item: SavedTranslation) => void }) {
  const [open, setOpen] = useState(false);
  const date = new Date(item.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <article className="rounded-2xl border border-ink-900/8 bg-white shadow-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 rounded-2xl p-4 text-left sm:p-5"
      >
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-ink-400">{date}</span>
          <span className="bn mt-1.5 block break-words text-base font-semibold leading-snug sm:text-lg">{item.bangla}</span>
        </span>
        <span className={cn("mt-1 shrink-0 text-ink-400 transition-transform", open && "rotate-180")} aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <div className="space-y-4 border-t border-ink-900/5 p-4 sm:p-5">
          <VersionList versions={item} />
          <Button variant="ghost" size="sm" onClick={() => onDelete(item)} className="text-ruby-700">
            Remove
          </Button>
        </div>
      )}
    </article>
  );
}

export function SavedTranslations({ items, loading, loadError, onRetry, onDelete }: SavedTranslationsProps) {
  const [filter, setFilter] = useState("");

  const visible = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((i) => [i.bangla, i.beginner, i.medium, i.advanced].some((text) => text.toLowerCase().includes(needle)));
  }, [items, filter]);

  return (
    <section aria-labelledby="saved-translations-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="saved-translations-heading" className="font-display text-2xl font-bold sm:text-3xl">
            My saved translations
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {loading ? "Loading…" : `${items.length} saved · used in the Translation test`}
            {!loading && visible.length !== items.length ? ` · showing ${visible.length}` : ""}
          </p>
        </div>
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search Bangla or English…"
          aria-label="Search saved translations"
          className="h-11 w-full rounded-xl border-2 border-ink-900/10 bg-white px-4 text-base outline-none focus:border-gem-500 sm:w-72 sm:text-sm"
        />
      </div>

      {loadError && (
        <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ore-300 bg-ore-100 p-4 text-sm">
          <span className="font-semibold">{loadError}</span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 space-y-4" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 && !loadError ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-ink-900/10 p-6 text-center sm:p-10">
          <p className="text-4xl" aria-hidden="true">
            📚
          </p>
          <p className="mt-3 font-display text-xl font-semibold">{items.length === 0 ? "Nothing saved yet" : "No translations match your search"}</p>
          <p className="mt-1 text-sm text-ink-500">
            {items.length === 0 ? "Translate a Bangla text above and press “Save” to build your test bank." : "Try a different word or clear the search."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visible.map((item) => (
            <SavedCard key={item.id} item={item} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}

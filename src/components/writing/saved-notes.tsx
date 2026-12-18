"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Block, MistakeList, SentencePair } from "@/components/writing/parts";
import { deleteSavedWriting, fetchSavedWriting } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { useLoadedList } from "@/lib/use-loaded-list";
import type { SavedWriting } from "@/types/writing";

const loadNotes = () => fetchSavedWriting().then((r) => r.items);

function NoteCard({ item, onDelete }: { item: SavedWriting; onDelete: (id: number) => void }) {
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
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-ink-400">
            <span className={cn("rounded-full px-2 py-0.5", item.source === "translation" ? "bg-ore-100 text-ore-600" : "bg-gem-50 text-gem-700")}>
              {item.source === "translation" ? "Translation test" : "Writing check"}
            </span>
            {date} · {item.mistakes.length} {item.mistakes.length === 1 ? "mistake" : "mistakes"}
          </span>
          <span className="mt-2 block break-words text-base font-medium leading-snug sm:text-lg">{item.corrected}</span>
        </span>
        <span className={cn("mt-1 shrink-0 text-ink-400 transition-transform", open && "rotate-180")} aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="space-y-4 border-t border-ink-900/5 p-4 sm:p-5">
          <Block title="What you wrote" tone="ink">
            <p className="text-base sm:text-lg">{item.original}</p>
          </Block>
          {item.mistakes.length > 0 && (
            <Block title="What to fix" tone="ore">
              <MistakeList mistakes={item.mistakes} />
            </Block>
          )}
          <Block title="✅ Correct version" tone="gem">
            <SentencePair english={item.corrected} bangla={item.bangla} />
          </Block>
          {item.advanced && (
            <Block title="🚀 Advanced IELTS version" tone="ore">
              <SentencePair english={item.advanced} bangla={item.advancedBangla} />
              {item.upgrades.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {item.upgrades.map((u) => (
                    <li key={u.phrase} className="rounded-lg bg-ore-100/60 px-2.5 py-1 text-sm">
                      <b>{u.phrase}</b> <span className="bn text-ink-700">{u.meaning}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Block>
          )}
          <Button variant="ghost" size="sm" onClick={() => onDelete(item.id)} className="text-ruby-700">
            Remove from notes
          </Button>
        </div>
      )}
    </article>
  );
}

export function SavedNotes() {
  const list = useLoadedList<SavedWriting>(loadNotes, "Could not load your notes.");
  const { items, loading, update, reload } = list;
  const [actionError, setActionError] = useState<string | null>(null);
  const error = actionError ?? list.error;

  async function remove(id: number) {
    try {
      await deleteSavedWriting(id);
      setActionError(null);
      update((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not remove this note.");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ore-300 bg-ore-100 p-4 text-sm">
          <span className="font-semibold">{error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setActionError(null);
              reload();
            }}
          >
            Try again
          </Button>
        </div>
      )}
      {items.length === 0 && !error ? (
        <div className="rounded-2xl border-2 border-dashed border-ink-900/10 p-6 text-center sm:p-10">
          <p className="text-4xl" aria-hidden="true">📝</p>
          <p className="mt-3 font-display text-xl font-semibold">No saved notes yet</p>
          <p className="mt-1 text-sm text-ink-500">Press “Save this” after a check or a translation test to keep it here.</p>
        </div>
      ) : (
        items.map((item) => <NoteCard key={item.id} item={item} onDelete={remove} />)
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { SessionCard } from "@/components/speaking/session-card";
import { Button } from "@/components/ui/button";
import { deleteSavedSpeaking, fetchSavedSpeaking } from "@/lib/api-client";
import { useLoadedList } from "@/lib/use-loaded-list";
import type { SavedSpeaking } from "@/types/speaking";

const loadSessions = () => fetchSavedSpeaking().then((r) => r.items);

export function SavedSessions() {
  const list = useLoadedList<SavedSpeaking>(loadSessions, "Could not load your saved sessions.");
  const { items, loading, update, reload } = list;
  const [actionError, setActionError] = useState<string | null>(null);
  const error = actionError ?? list.error;

  async function remove(id: number) {
    try {
      await deleteSavedSpeaking(id);
      setActionError(null);
      update((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete this session.");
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
          <p className="text-4xl" aria-hidden="true">
            🎙️
          </p>
          <p className="mt-3 font-display text-xl font-semibold">No saved sessions yet</p>
          <p className="mt-1 text-sm text-ink-500">After a conversation, press “Save this session” on the summary to keep it here.</p>
        </div>
      ) : (
        items.map((item) => <SessionCard key={item.id} item={item} onDelete={remove} />)
      )}
    </div>
  );
}

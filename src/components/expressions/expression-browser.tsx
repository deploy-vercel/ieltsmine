"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ExpressionCard } from "@/components/expressions/expression-card";
import { cn } from "@/lib/cn";
import type { ExpressionEntry, ExpressionKind } from "@/types/expression";

const chip = (active: boolean) =>
  cn(
    "min-h-10 shrink-0 rounded-lg px-3 text-sm font-bold",
    active ? "bg-gem-500 text-white" : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50",
  );

interface Props {
  items: ExpressionEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function ExpressionBrowser({ items, loading, error, onRetry }: Props) {
  const [kind, setKind] = useState<ExpressionKind>("expression");
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const ofKind = useMemo(() => items.filter((i) => i.kind === kind), [items, kind]);
  const categories = useMemo(() => [...new Set(ofKind.map((i) => i.category))], [ofKind]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return ofKind.filter((item) => {
      if (category && item.category !== category) return false;
      if (!needle) return true;
      return (
        item.phrase.toLowerCase().includes(needle) ||
        item.example.toLowerCase().includes(needle) ||
        item.meaning.includes(search.trim())
      );
    });
  }, [ofKind, category, search]);

  return (
    <section aria-labelledby="browse-heading" className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="browse-heading" className="sr-only">
          Browse expressions
        </h2>
        {(["expression", "idiom"] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={chip(kind === k)}
            onClick={() => {
              setKind(k);
              setCategory(null);
            }}
          >
            {k === "expression" ? "High-impact expressions" : "Idioms"} ({items.filter((i) => i.kind === k).length})
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by phrase, Bangla meaning or example…"
        aria-label="Search expressions"
        className="h-12 w-full rounded-xl border-2 border-ink-900/10 bg-white px-4 text-base outline-none focus:border-gem-500"
      />

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
        <button type="button" className={chip(category === null)} onClick={() => setCategory(null)}>
          All
        </button>
        {categories.map((c) => (
          <button key={c} type="button" className={chip(category === c)} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          {error}{" "}
          <Button variant="outline" size="sm" onClick={onRetry} className="ml-2">
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <p role="status" className="text-sm font-semibold text-ink-500">
          Loading…
        </p>
      ) : !error && ofKind.length === 0 ? (
        <p className="rounded-xl bg-ore-100 px-4 py-3 text-sm font-semibold text-ink-900">
          Nothing here yet. Run <code>npm run db:import:expressions</code> once to load the expressions into the database.
        </p>
      ) : (
        <>
          <p className="text-sm text-ink-500">
            Showing {visible.length} of {ofKind.length}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <ExpressionCard key={item.id} entry={item} />
            ))}
          </div>
          {visible.length === 0 && ofKind.length > 0 && <p className="text-ink-500">No matches. Try another search.</p>}
        </>
      )}
    </section>
  );
}

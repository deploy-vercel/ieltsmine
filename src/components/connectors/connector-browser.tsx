"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConnectorCard } from "@/components/connectors/connector-card";
import { cn } from "@/lib/cn";
import type { ConnectorEntry } from "@/types/connector";

const chip = (active: boolean) =>
  cn(
    "min-h-10 shrink-0 rounded-lg px-3 text-sm font-bold",
    active ? "bg-gem-500 text-white" : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50",
  );

interface Props {
  items: ConnectorEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function ConnectorBrowser({ items, loading, error, onRetry }: Props) {
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category && item.category !== category) return false;
      if (!needle) return true;
      return (
        item.connector.toLowerCase().includes(needle) ||
        item.example.toLowerCase().includes(needle) ||
        item.meaning.includes(search.trim())
      );
    });
  }, [items, category, search]);

  return (
    <section aria-labelledby="browse-heading" className="space-y-5">
      <h2 id="browse-heading" className="sr-only">
        Browse connectors
      </h2>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by connector, Bangla meaning or example…"
        aria-label="Search connectors"
        className="h-12 w-full rounded-xl border-2 border-ink-900/10 bg-white px-4 text-base outline-none focus:border-gem-500"
      />

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
        <button type="button" className={chip(category === null)} onClick={() => setCategory(null)}>
          All ({items.length})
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
      ) : !error && items.length === 0 ? (
        <p className="rounded-xl bg-ore-100 px-4 py-3 text-sm font-semibold text-ink-900">
          Nothing here yet. Run <code>npm run db:import:connectors</code> once to load the connectors into the database.
        </p>
      ) : (
        <>
          <p className="text-sm text-ink-500">
            Showing {visible.length} of {items.length}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <ConnectorCard key={item.id} entry={item} />
            ))}
          </div>
          {visible.length === 0 && items.length > 0 && <p className="text-ink-500">No matches. Try another search.</p>}
        </>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";
import { ExpressionBrowser } from "@/components/expressions/expression-browser";
import { ExpressionTest } from "@/components/expressions/expression-test";
import { fetchExpressions } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { useLoadedList } from "@/lib/use-loaded-list";
import type { Scope } from "@/components/expressions/test-setup";
import type { ExpressionEntry } from "@/types/expression";

type Tab = "learn" | "test";

const loadExpressions = () => fetchExpressions().then((r) => r.items);

export function ExpressionsClient({ initialTab = "learn", initialScope = "all" }: { initialTab?: Tab; initialScope?: Scope }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const { items, loading, error, reload } = useLoadedList<ExpressionEntry>(loadExpressions, "Could not load the expressions.");

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Expressions" className="flex gap-2 rounded-2xl bg-ink-900/5 p-1.5">
        {(
          [
            ["learn", "📖 Learn"],
            ["test", "📝 Test"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            role="tab"
            type="button"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              "min-h-11 flex-1 rounded-xl px-4 text-sm font-bold transition-colors",
              tab === value ? "bg-white text-ink-900 shadow-card" : "text-ink-500 hover:text-ink-900",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "learn" ? (
        <ExpressionBrowser items={items} loading={loading} error={error} onRetry={reload} />
      ) : (
        <ExpressionTest initialScope={initialScope} />
      )}
    </div>
  );
}

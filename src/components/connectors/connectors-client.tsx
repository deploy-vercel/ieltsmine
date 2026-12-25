"use client";

import { useState } from "react";
import { ConnectorBrowser } from "@/components/connectors/connector-browser";
import { ConnectorTest } from "@/components/connectors/connector-test";
import { fetchConnectors } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { useLoadedList } from "@/lib/use-loaded-list";
import type { ConnectorEntry } from "@/types/connector";

type Tab = "learn" | "test";

const loadConnectors = () => fetchConnectors().then((r) => r.items);

export function ConnectorsClient({ initialTab = "learn" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const { items, loading, error, reload } = useLoadedList<ConnectorEntry>(loadConnectors, "Could not load the connectors.");

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Connectors" className="flex gap-2 rounded-2xl bg-ink-900/5 p-1.5">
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
        <ConnectorBrowser items={items} loading={loading} error={error} onRetry={reload} />
      ) : (
        <ConnectorTest categories={[...new Set(items.map((i) => i.category))]} />
      )}
    </div>
  );
}

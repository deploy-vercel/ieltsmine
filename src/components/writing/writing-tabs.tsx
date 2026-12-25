"use client";

import { useState } from "react";
import { CheckPanel } from "@/components/writing/check-panel";
import { SavedNotes } from "@/components/writing/saved-notes";
import { TranslationPanel } from "@/components/writing/translation-panel";
import { cn } from "@/lib/cn";

const TABS = [
  { id: "check", label: "✍️ Check my writing" },
  { id: "translate", label: "🔁 Translation test" },
  { id: "notes", label: "📒 My notes" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

export function WritingTabs({ initialTab = "check" }: { initialTab?: TabId }) {
  const [tab, setTab] = useState<TabId>(initialTab);

  return (
    <div>
      <div role="tablist" aria-label="Writing coach" className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl bg-ink-900/5 p-1.5 [scrollbar-width:none] sm:mb-8 sm:gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={cn(
              "min-h-11 flex-1 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors sm:px-4",
              tab === t.id ? "bg-white text-ink-900 shadow-card" : "text-ink-500 hover:text-ink-900",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Panels stay mounted so a half-written answer is not lost when switching tabs. */}
      <div role="tabpanel" id="panel-check" aria-labelledby="tab-check" hidden={tab !== "check"}>
        <CheckPanel />
      </div>
      <div role="tabpanel" id="panel-translate" aria-labelledby="tab-translate" hidden={tab !== "translate"}>
        <TranslationPanel />
      </div>
      <div role="tabpanel" id="panel-notes" aria-labelledby="tab-notes" hidden={tab !== "notes"}>
        {tab === "notes" && <SavedNotes />}
      </div>
    </div>
  );
}

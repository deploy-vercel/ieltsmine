"use client";

import { useState } from "react";
import { SavedSessions } from "@/components/speaking/saved-sessions";
import { SpeakingClient } from "@/components/speaking/speaking-client";
import { cn } from "@/lib/cn";

const TABS = [
  { id: "practice", label: "🎤 Talk to Buddy" },
  { id: "saved", label: "📒 Saved sessions" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function SpeakingTabs() {
  const [tab, setTab] = useState<TabId>("practice");

  return (
    <div>
      <div role="tablist" aria-label="Speaking buddy" className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl bg-ink-900/5 p-1.5 [scrollbar-width:none] sm:mb-8 sm:gap-2">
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
      {/* The conversation stays mounted so switching tabs never loses it. */}
      <div role="tabpanel" id="panel-practice" aria-labelledby="tab-practice" hidden={tab !== "practice"}>
        <SpeakingClient />
      </div>
      <div role="tabpanel" id="panel-saved" aria-labelledby="tab-saved" hidden={tab !== "saved"}>
        {tab === "saved" && <SavedSessions />}
      </div>
    </div>
  );
}

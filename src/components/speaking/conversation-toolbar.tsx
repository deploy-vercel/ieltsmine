"use client";

import type { SpeakingSetup } from "@/types/speaking";

interface ToolbarProps {
  setup: SpeakingSetup;
  voiceSupported: boolean;
  canSpeak: boolean;
  handsFree: boolean;
  muted: boolean;
  onHandsFree: (value: boolean) => void;
  onMuted: (value: boolean) => void;
}

const BOX = "h-5 w-5 shrink-0 accent-[var(--color-gem-500)]";

export function ConversationToolbar({ setup, voiceSupported, canSpeak, handsFree, muted, onHandsFree, onMuted }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl bg-ink-900/5 px-3 py-3 text-sm sm:px-4">
      <p className="min-w-0 break-words font-semibold">
        {setup.mode === "ielts" ? "🎓 IELTS speaking" : "💬 Friendly chat"} · {setup.level}
        {setup.topic ? ` · ${setup.topic}` : ""}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {voiceSupported && (
          <label className="flex min-h-10 cursor-pointer items-center gap-2 font-semibold">
            <input type="checkbox" checked={handsFree} onChange={(e) => onHandsFree(e.target.checked)} className={BOX} />
            Hands-free
          </label>
        )}
        {canSpeak && (
          <label className="flex min-h-10 cursor-pointer items-center gap-2 font-semibold">
            <input type="checkbox" checked={!muted} onChange={(e) => onMuted(!e.target.checked)} className={BOX} />
            Buddy voice
          </label>
        )}
      </div>
    </div>
  );
}

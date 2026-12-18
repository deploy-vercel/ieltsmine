"use client";

import { cn } from "@/lib/cn";
import type { TranslationLevel } from "@/types/writing";

const LEVELS: Array<{ value: TranslationLevel; label: string; hint: string }> = [
  { value: "easy", label: "Easy", hint: "Band 5" },
  { value: "medium", label: "Medium", hint: "Band 6–6.5" },
  { value: "hard", label: "Hard", hint: "Band 7+" },
];
const TOPICS = ["any", "education", "environment", "technology", "health", "society", "work", "travel", "culture"];

interface SetupProps {
  level: TranslationLevel;
  topic: string;
  onLevel: (level: TranslationLevel) => void;
  onTopic: (topic: string) => void;
}

export function TranslationSetup({ level, topic, onLevel, onTopic }: SetupProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <p className="text-sm font-bold">Level</p>
        <div className="mt-2 flex rounded-xl border-2 border-ink-900/10 p-1" role="group" aria-label="Level">
          {LEVELS.map((l) => (
            <button
              key={l.value}
              type="button"
              onClick={() => onLevel(l.value)}
              aria-pressed={level === l.value}
              title={l.hint}
              className={cn(
                "min-h-10 flex-1 rounded-lg py-2 text-sm font-semibold transition-colors",
                level === l.value ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="topic" className="text-sm font-bold">
          Topic
        </label>
        <select
          id="topic"
          value={topic}
          onChange={(e) => onTopic(e.target.value)}
          className="mt-2 h-[46px] w-full min-w-0 rounded-xl border-2 border-ink-900/10 bg-white px-3 text-base font-semibold capitalize outline-none focus:border-gem-500 sm:text-sm"
        >
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t === "any" ? "Any topic" : t}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 80 ? "bg-gem-500" : score >= 55 ? "bg-ore-500" : "bg-ruby-500";
  const title = score >= 80 ? "Excellent translation!" : score >= 55 ? "Good effort – nearly there" : "Keep practising";
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink-900/8 bg-white p-4 shadow-card sm:gap-4 sm:p-5">
      <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-full text-lg font-bold text-white sm:h-16 sm:w-16 sm:text-xl", tone)}>{score}</span>
      <div className="min-w-0">
        <p className="font-display text-lg font-bold sm:text-xl">{title}</p>
        <p className="text-sm text-ink-500">Score out of 100 for meaning, grammar and natural English.</p>
      </div>
    </div>
  );
}

"use client";

import { cn } from "@/lib/cn";

export function QuestionNavigator({
  total,
  current,
  answered,
  onGo,
}: {
  total: number;
  current: number;
  answered: boolean[];
  onGo: (index: number) => void;
}) {
  return (
    <nav aria-label="Question navigator">
      <ul className="grid grid-cols-6 gap-2 min-[400px]:grid-cols-8 sm:grid-cols-10 lg:grid-cols-5">
        {Array.from({ length: total }, (_, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onGo(i)}
              aria-label={`Question ${i + 1}${answered[i] ? ", answered" : ", not answered"}`}
              aria-current={i === current ? "step" : undefined}
              className={cn(
                "grid h-10 w-full place-items-center rounded-lg text-sm font-bold transition-colors",
                i === current
                  ? "bg-ink-900 text-white ring-2 ring-ore-400"
                  : answered[i]
                    ? "bg-gem-500 text-white hover:bg-gem-400"
                    : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50",
              )}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500">
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-gem-500" /> Answered
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-3 w-3 rounded bg-white ring-1 ring-ink-900/20" /> Pending
        </span>
      </p>
    </nav>
  );
}

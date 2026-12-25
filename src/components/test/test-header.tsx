import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";

export function TestHeader({
  current,
  total,
  remaining,
  answeredCount,
}: {
  current: number;
  total: number;
  remaining: number;
  answeredCount: number;
}) {
  const progress = Math.round((answeredCount / total) * 100);
  const low = remaining <= 60;

  return (
    <div className="sticky top-16 z-30 [@media(max-height:32rem)]:static -mx-4 border-b border-ink-900/5 bg-paper/95 px-4 py-2.5 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:py-3">
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <p className="min-w-0 text-sm font-semibold text-ink-700">
          Question <b className="text-ink-900">{current + 1}</b> / {total}
        </p>
        <p
          role="timer"
          aria-label="Time remaining"
          className={cn(
            "shrink-0 rounded-xl px-3 py-1 font-mono text-lg font-bold tabular-nums sm:px-4 sm:py-1.5 sm:text-xl",
            low ? "animate-pulse bg-ruby-500 text-white" : "bg-ink-900 text-white",
          )}
        >
          ⏱ {formatClock(remaining)}
        </p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-ink-900/10 sm:mt-3"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Answered progress"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-gem-400 to-gem-600 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-ink-500 sm:mt-1.5">
        {answeredCount} of {total} answered
      </p>
    </div>
  );
}

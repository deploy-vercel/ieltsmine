"use client";

import { ButtonLink } from "@/components/ui/button";
import { formatDuration } from "@/lib/format";
import { useProgress } from "@/lib/progress-store";

export function ProgressPanel() {
  const history = useProgress();
  const latest = history.slice(0, 7).reverse();
  const best = history.reduce((max, e) => Math.max(max, e.accuracy), 0);
  const average = history.length ? history.reduce((sum, e) => sum + e.accuracy, 0) / history.length : 0;

  return (
    <div className="rounded-3xl border border-white/10 bg-ink-800/70 p-4 shadow-lift backdrop-blur min-[400px]:p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Your vocabulary test history</p>
          <p className="mt-1 text-sm text-ink-200">Saved privately on this device.</p>
        </div>
        <ButtonLink href="/vocabulary?test=1" variant="gold" size="sm">
          Take a test
        </ButtonLink>
      </div>

      {history.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/15 p-6 text-center sm:mt-8 sm:p-8">
          <p className="font-display text-xl font-semibold text-white">No tests yet</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-ink-200">
            Take your first vocabulary test and your accuracy will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            <Stat label="Tests" value={String(history.length)} />
            <Stat label="Average" value={`${Math.round(average)}%`} />
            <Stat label="Best" value={`${Math.round(best)}%`} />
          </div>

          <div className="mt-6 flex h-36 items-end gap-1 sm:gap-2" role="img" aria-label="Accuracy of your recent tests">
            {latest.map((entry) => (
              <div key={entry.sessionId} className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[11px] font-semibold text-ink-200">{Math.round(entry.accuracy)}%</span>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-gem-600 to-gem-300 transition-all group-hover:from-ore-500 group-hover:to-ore-300"
                  style={{ height: `${Math.max(entry.accuracy, 4)}%` }}
                />
              </div>
            ))}
          </div>

          <ul className="mt-6 divide-y divide-white/10 text-sm">
            {history.slice(0, 3).map((entry) => (
              <li key={entry.sessionId} className="flex flex-wrap items-center justify-between gap-x-3 py-2.5">
                <span className="text-ink-200">{new Date(entry.date).toLocaleDateString()}</span>
                <span className="font-semibold text-white">
                  {entry.correct}/{entry.total} · {formatDuration(entry.timeTakenSeconds)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10 sm:p-4">
      <p className="font-display text-xl font-bold text-white sm:text-2xl">{value}</p>
      <p className="text-xs text-ink-200">{label}</p>
    </div>
  );
}

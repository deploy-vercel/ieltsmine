import { formatDuration, performanceLabel } from "@/lib/format";
import type { TestResult } from "@/types/test";

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 sm:p-4">
      <p className={`font-display text-2xl font-bold sm:text-3xl ${tone ?? "text-white"}`}>{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink-200 sm:text-xs">{label}</p>
    </div>
  );
}

export function ResultSummary({ result }: { result: TestResult }) {
  const { title, message } = performanceLabel(result.accuracy);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - result.accuracy / 100);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white shadow-lift sm:p-10">
      <div className="dot-grid absolute inset-0" aria-hidden="true" />
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gem-500/30 blur-3xl" aria-hidden="true" />
      <div className="relative grid items-center gap-6 sm:gap-8 md:grid-cols-[auto_1fr]">
        <div className="relative mx-auto h-36 w-36 sm:h-44 sm:w-44">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" role="img" aria-label={`Accuracy ${result.accuracy}%`}>
            <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="var(--color-ore-400)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="font-display text-3xl font-bold sm:text-4xl">{result.accuracy}%</p>
              <p className="text-xs text-ink-200">accuracy</p>
            </div>
          </div>
        </div>

        <div className="min-w-0 text-center md:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Your result</p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-2 text-ink-200">{message}</p>
          <p className="mt-4 text-lg">
            Final score:{" "}
            <b className="font-display text-3xl text-ore-400">
              {result.score}
              <span className="text-xl text-ink-200"> / {result.maxScore}</span>
            </b>
          </p>
        </div>
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
        <Stat label="Total questions" value={result.totalQuestions} />
        <Stat label="Correct" value={result.correct} tone="text-gem-300" />
        <Stat label="Incorrect" value={result.incorrect} tone="text-ruby-200" />
        <Stat label="Unanswered" value={result.unanswered} tone="text-ore-300" />
        <Stat label="Time taken" value={formatDuration(result.timeTakenSeconds)} />
      </div>
      <p className="relative mt-4 text-xs text-ink-400">Time allowed: {formatDuration(result.durationSeconds)}</p>
    </section>
  );
}

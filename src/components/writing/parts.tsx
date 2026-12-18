"use client";

import { speak } from "@/lib/speak";

export function Block({ title, tone, children }: { title: string; tone: "gem" | "ore" | "ink"; children: React.ReactNode }) {
  const colour = { gem: "text-gem-600", ore: "text-ore-600", ink: "text-ink-500" }[tone];
  return (
    <section className="min-w-0 break-words rounded-2xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-5">
      <h3 className={`text-[11px] font-bold uppercase tracking-[0.18em] ${colour}`}>{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** An English sentence with a listen button and its Bangla translation underneath. */
export function SentencePair({ english, bangla }: { english: string; bangla?: string }) {
  return (
    <>
      <p className="text-lg font-medium leading-relaxed text-ink-900 sm:text-xl">
        {english}
        <button
          type="button"
          onClick={() => speak(english)}
          aria-label="Listen to this sentence"
          className="ml-1 inline-grid h-9 w-9 place-items-center align-middle text-base opacity-70 hover:opacity-100"
        >
          🔊
        </button>
      </p>
      {bangla && <p className="bn mt-3 border-t border-ink-900/5 pt-3 text-base leading-relaxed text-ink-500 sm:text-lg">{bangla}</p>}
    </>
  );
}

export function MistakeList({
  mistakes,
}: {
  mistakes: Array<{ wrong: string; correct: string; type: string; explanation: string; explanationBn: string }>;
}) {
  return (
    <ol className="space-y-4">
      {mistakes.map((m, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ruby-500 text-xs font-bold text-white">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base">
              <span className="rounded-md bg-ruby-50 px-2 py-0.5 font-semibold text-ruby-700 line-through decoration-2">{m.wrong}</span>
              <span aria-hidden="true">→</span>
              <span className="sr-only">should be</span>
              <span className="rounded-md bg-gem-50 px-2 py-0.5 font-semibold text-gem-700">{m.correct}</span>
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-semibold text-ink-700">{m.type}</span>
            </p>
            {m.explanation && <p className="mt-1.5 text-sm text-ink-700">{m.explanation}</p>}
            {m.explanationBn && <p className="bn mt-1 text-sm text-ink-500">{m.explanationBn}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

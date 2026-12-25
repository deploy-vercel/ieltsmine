"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ExpressionKind } from "@/types/expression";

export type Scope = ExpressionKind | "all";
const COUNTS = [5, 10, 20] as const;

const SCOPES: ReadonlyArray<readonly [Scope, string]> = [
  ["all", "Both"],
  ["expression", "High-impact expressions"],
  ["idiom", "Idioms"],
];

const chip = (active: boolean) =>
  cn(
    "min-h-10 min-w-11 rounded-lg px-3 text-sm font-bold",
    active ? "bg-gem-500 text-white" : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50",
  );

interface Props {
  scope: Scope;
  count: number;
  loading: boolean;
  error: string | null;
  onScope: (scope: Scope) => void;
  onCount: (count: number) => void;
  onStart: () => void;
}

export function TestSetup({ scope, count, loading, error, onScope, onCount, onStart }: Props) {
  return (
    <section className="rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-8">
      <h2 className="font-display text-2xl font-bold">Expression test</h2>
      <p className="mt-2 text-ink-500">
        Pick the correct Bangla meaning from 4 options, then write your own sentence with the expression. AI shows your
        mistakes and the correct sentence.
      </p>

      <p className="mt-6 text-sm font-bold">What do you want to practise?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {SCOPES.map(([value, label]) => (
          <button key={value} type="button" className={chip(scope === value)} onClick={() => onScope(value)}>
            {label}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm font-bold">Number of questions</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {COUNTS.map((c) => (
          <button key={c} type="button" className={chip(count === c)} onClick={() => onCount(c)}>
            {c}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          {error}
        </p>
      )}
      <Button variant="primary" size="lg" className="mt-6" onClick={onStart} disabled={loading}>
        {loading ? "Preparing…" : "Start test"}
      </Button>
    </section>
  );
}

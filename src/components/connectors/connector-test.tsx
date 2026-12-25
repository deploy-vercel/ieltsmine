"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConnectorQuestionView } from "@/components/connectors/connector-question-view";
import { fetchConnectorQuiz } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { ConnectorQuestion } from "@/types/connector";

const COUNTS = [5, 10, 20] as const;

const chip = (active: boolean) =>
  cn(
    "min-h-10 min-w-11 rounded-lg px-3 text-sm font-bold",
    active ? "bg-gem-500 text-white" : "bg-white text-ink-700 ring-1 ring-ink-900/10 hover:bg-gem-50",
  );

export function ConnectorTest({ categories }: { categories: string[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [count, setCount] = useState(10);
  const [questions, setQuestions] = useState<ConnectorQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLoading(true);
    setError(null);
    try {
      const { questions: list } = await fetchConnectorQuiz(category ?? undefined, count);
      setQuestions(list);
      setIndex(0);
      setScore(0);
      setDone(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the test.");
    } finally {
      setLoading(false);
    }
  }

  if (!questions) {
    return (
      <section className="rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-8">
        <h2 className="font-display text-2xl font-bold">Connector test</h2>
        <p className="mt-2 text-ink-500">
          Pick the correct Bangla meaning from 4 options, then write your own sentence with the connector. AI shows your mistakes
          and the correct sentence.
        </p>

        <p className="mt-6 text-sm font-bold">What do you want to practise?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={chip(category === null)} onClick={() => setCategory(null)}>
            All 200 connectors
          </button>
          {categories.map((c) => (
            <button key={c} type="button" className={chip(category === c)} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        <p className="mt-5 text-sm font-bold">Number of questions</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} type="button" className={chip(count === c)} onClick={() => setCount(c)}>
              {c}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
            {error}
          </p>
        )}
        <Button variant="primary" size="lg" className="mt-6" onClick={start} disabled={loading}>
          {loading ? "Preparing…" : "Start test"}
        </Button>
      </section>
    );
  }

  if (done) {
    const total = questions.length;
    return (
      <section className="rounded-3xl border border-ink-900/8 bg-white p-6 text-center shadow-card sm:p-10">
        <p className="text-5xl" aria-hidden="true">
          {score / total >= 0.7 ? "🏆" : "💪"}
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold">
          You got {score} / {total} meanings right
        </h2>
        <p className="mt-2 text-ink-500">Keep practising – writing your own sentences is the fastest way to remember connectors.</p>
        <Button variant="primary" size="lg" className="mt-6" onClick={() => setQuestions(null)}>
          Take another test
        </Button>
      </section>
    );
  }

  const question = questions[index];
  const isLast = index + 1 >= questions.length;

  return (
    <ConnectorQuestionView
      key={question.id}
      question={question}
      number={index + 1}
      total={questions.length}
      score={score}
      isLast={isLast}
      onGraded={(correct) => correct && setScore((s) => s + 1)}
      onNext={() => (isLast ? setDone(true) : setIndex((i) => i + 1))}
    />
  );
}

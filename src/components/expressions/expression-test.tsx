"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { QuestionView } from "@/components/expressions/question-view";
import { TestSetup, type Scope } from "@/components/expressions/test-setup";
import { fetchExpressionQuiz } from "@/lib/api-client";
import type { ExpressionQuestion } from "@/types/expression";

export function ExpressionTest({ initialScope = "all" }: { initialScope?: Scope }) {
  const [scope, setScope] = useState<Scope>(initialScope);
  const [count, setCount] = useState(10);
  const [questions, setQuestions] = useState<ExpressionQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLoading(true);
    setError(null);
    try {
      const { questions: list } = await fetchExpressionQuiz(scope === "all" ? undefined : scope, count);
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
      <TestSetup scope={scope} count={count} loading={loading} error={error} onScope={setScope} onCount={setCount} onStart={start} />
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
        <p className="mt-2 text-ink-500">Keep practising – writing your own sentences is the fastest way to remember them.</p>
        <Button variant="primary" size="lg" className="mt-6" onClick={() => setQuestions(null)}>
          Take another test
        </Button>
      </section>
    );
  }

  const question = questions[index];
  const isLast = index + 1 >= questions.length;

  return (
    <QuestionView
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

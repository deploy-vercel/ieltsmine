"use client";

import { useState } from "react";
import { SentenceStep } from "@/components/expressions/sentence-step";
import { SpeakButton } from "@/components/ui/speak-button";
import { answerExpression } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { ExpressionAnswerResult, ExpressionQuestion } from "@/types/expression";

interface Props {
  question: ExpressionQuestion;
  number: number;
  total: number;
  score: number;
  isLast: boolean;
  onGraded: (correct: boolean) => void;
  onNext: () => void;
}

/**
 * One test question. Step 1: choose the Bangla meaning (graded on the server). Step 2: write a sentence (AI feedback).
 * The parent renders this with `key={question.id}` so all state resets for every question.
 */
export function QuestionView({ question, number, total, score, isLast, onGraded, onNext }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [graded, setGraded] = useState<ExpressionAnswerResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(option: string) {
    if (selected) return;
    setSelected(option);
    setError(null);
    try {
      const result = await answerExpression(question.id, option);
      setGraded(result);
      onGraded(result.correct);
    } catch (err) {
      setSelected(null);
      setError(err instanceof Error ? err.message : "Could not check your answer.");
    }
  }

  return (
    <section className="space-y-5 rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-8" aria-live="polite">
      <div className="flex items-center justify-between text-sm font-semibold text-ink-500">
        <span>
          Question {number} of {total}
        </span>
        <span>Score: {score}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink-900/5">
        <div className="h-full rounded-full bg-gem-500 transition-all" style={{ width: `${((number - 1) / total) * 100}%` }} />
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gem-600">Step 1 · What is the Bangla meaning?</p>
        <div className="mt-2 flex items-start gap-2">
          <h2 className="min-w-0 flex-1 break-words font-display text-2xl font-bold leading-snug sm:text-3xl">{question.phrase}</h2>
          <SpeakButton text={question.phrase.replace(/\.\.\./g, "")} label={`Hear ${question.phrase}`} slow />
        </div>
      </div>

      <div className="grid gap-3">
        {question.options.map((option) => {
          const isSelected = selected === option;
          const isAnswer = graded?.answer === option;
          return (
            <button
              key={option}
              type="button"
              disabled={selected !== null}
              onClick={() => choose(option)}
              className={cn(
                "bn min-h-12 rounded-xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors",
                !graded && !isSelected && "border-ink-900/10 bg-paper hover:border-gem-500",
                !graded && isSelected && "border-gem-500 bg-gem-50",
                graded && isAnswer && "border-gem-500 bg-gem-50 text-gem-700",
                graded && isSelected && !isAnswer && "border-ruby-500 bg-ruby-50 text-ruby-700",
                graded && !isSelected && !isAnswer && "border-ink-900/10 bg-paper opacity-60",
              )}
            >
              {option}
              {graded && isAnswer && " ✓"}
              {graded && isSelected && !isAnswer && " ✗"}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          {error}
        </p>
      )}

      {graded && (
        <div className="animate-rise space-y-5">
          <p
            role="status"
            className={cn("rounded-xl px-4 py-3 text-sm font-semibold", graded.correct ? "bg-gem-50 text-gem-700" : "bg-ruby-50 text-ruby-700")}
          >
            {graded.correct ? "Correct! 🎉" : "Not quite. The correct meaning is highlighted in green."}
            <span className="mt-1 block font-normal text-ink-700">Example: “{graded.example}”</span>
          </p>
          <SentenceStep expressionId={question.id} phrase={question.phrase} isLast={isLast} onNext={onNext} />
        </div>
      )}
    </section>
  );
}

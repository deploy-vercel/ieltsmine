"use client";

import { useEffect, useState } from "react";
import { ReviewCard } from "@/components/result/review-card";
import { ResultSummary } from "@/components/result/result-summary";
import { Button, ButtonLink } from "@/components/ui/button";
import { fetchExplanations, fetchResult } from "@/lib/api-client";
import { saveProgress } from "@/lib/progress-store";
import type { AiExplanation, TestResult } from "@/types/test";

type AiState = "idle" | "loading" | "ready" | "unavailable";

export function ResultView({ id }: { id: string }) {
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ai, setAi] = useState<Record<string, AiExplanation>>({});
  const [aiState, setAiState] = useState<AiState>("idle");

  useEffect(() => {
    let cancelled = false;
    fetchResult(id)
      .then((data) => {
        if (cancelled) return;
        setResult(data);
        saveProgress(data); // idempotent: keyed by session id
      })
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : "Could not load the result."));
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function loadAi() {
    setAiState("loading");
    try {
      const data = await fetchExplanations(id);
      setAi(data.explanations);
      setAiState(data.available && Object.keys(data.explanations).length > 0 ? "ready" : "unavailable");
    } catch {
      setAiState("unavailable");
    }
  }

  if (error) {
    return (
      <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-ruby-200 bg-ruby-50 p-6 text-center sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ruby-700">Result not available</h1>
        <p className="mt-2 text-ruby-700">{error}</p>
        <ButtonLink href="/vocabulary" className="mt-6">
          Back to vocabulary
        </ButtonLink>
      </div>
    );
  }
  if (!result) return <div className="skeleton h-80 rounded-3xl sm:h-96" aria-label="Loading result" />;

  const perfect = result.reviews.length === 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
      <ResultSummary result={result} />

      <div className="flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/vocabulary?test=1" variant="gold" size="lg">
          Take another test
        </ButtonLink>
        <ButtonLink href="/vocabulary" variant="outline" size="lg">
          Review vocabulary
        </ButtonLink>
      </div>

      {perfect ? (
        <div className="rounded-3xl border border-gem-200 bg-gem-50 p-6 text-center sm:p-10">
          <p className="text-5xl">🏆</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-gem-700 sm:text-3xl">Perfect score!</h2>
          <p className="mt-2 text-ink-500">Every answer was correct. Try a longer test to challenge yourself.</p>
        </div>
      ) : (
        <section aria-labelledby="review-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="review-title" className="font-display text-2xl font-bold sm:text-3xl">
                Learn from your mistakes
              </h2>
              <p className="mt-1 text-ink-500">
                {result.reviews.length} question{result.reviews.length === 1 ? "" : "s"} to review.
              </p>
            </div>
            {aiState === "idle" && (
              <Button variant="dark" onClick={loadAi}>
                ✨ Get AI tips
              </Button>
            )}
            {aiState === "loading" && <p className="text-sm font-semibold text-ink-500">Your AI tutor is thinking…</p>}
            {aiState === "unavailable" && (
              <p className="text-sm text-ink-500">AI tips are unavailable right now. The explanations below still apply.</p>
            )}
          </div>
          <div className="mt-6 space-y-5">
            {result.reviews.map((review) => (
              <ReviewCard key={review.questionId} review={review} ai={ai[review.questionId]} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

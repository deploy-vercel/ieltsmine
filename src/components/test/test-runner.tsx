"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { QuestionNavigator } from "@/components/test/question-navigator";
import { QuestionPanel } from "@/components/test/question-panel";
import { SubmitDialog } from "@/components/test/submit-dialog";
import { TestHeader } from "@/components/test/test-header";
import { useCountdown } from "@/components/test/use-countdown";
import { Button } from "@/components/ui/button";
import { fetchTest, submitTest } from "@/lib/api-client";
import { saveProgress } from "@/lib/progress-store";
import type { AnswerMap, AnswerValue, TestSessionPublic } from "@/types/test";

function isAnswered(value: AnswerValue | undefined): boolean {
  if (typeof value === "string") return value.trim() !== "";
  return typeof value === "object" && value !== null && Object.keys(value).length > 0;
}

export function TestRunner({ id }: { id: string }) {
  const router = useRouter();
  const [session, setSession] = useState<TestSessionPublic | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchTest(id)
      .then((data) => {
        if (cancelled) return;
        if (data.submitted) router.replace(`/vocabulary/test/${id}/result`);
        else setSession(data);
      })
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : "Could not load the test."));
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  if (error) {
    return (
      <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-ruby-200 bg-ruby-50 p-6 text-center sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ruby-700">We couldn&apos;t open this test</h1>
        <p className="mt-2 text-ruby-700">{error}</p>
        <Button className="mt-6" onClick={() => router.push("/vocabulary?test=1")}>
          Start a new test
        </Button>
      </div>
    );
  }
  if (!session) return <div className="skeleton mx-auto h-80 max-w-3xl rounded-3xl sm:h-96" aria-label="Loading test" />;
  return <ActiveTest session={session} />;
}

function ActiveTest({ session }: { session: TestSessionPublic }) {
  const router = useRouter();
  const storageKey = `ieltsmine:answers:${session.id}`;
  const { questions } = session;

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>(() => {
    try {
      return JSON.parse(window.sessionStorage.getItem(storageKey) ?? "{}") as AnswerMap;
    } catch {
      return {};
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitted = useRef(false);
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      /* storage unavailable – answers just won't survive a refresh */
    }
  }, [answers, storageKey]);

  const finish = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitTest(session.id, answersRef.current);
      saveProgress(result);
      window.sessionStorage.removeItem(storageKey);
      router.push(`/vocabulary/test/${session.id}/result`);
    } catch (err) {
      submitted.current = false;
      setSubmitting(false);
      setConfirming(false);
      setError(err instanceof Error ? err.message : "Could not submit the test. Please try again.");
    }
  }, [router, session.id, storageKey]);

  const remaining = useCountdown(session.remainingSeconds, true, finish);

  const question = questions[current];
  const answeredFlags = questions.map((q) => isAnswered(answers[q.id]));
  const answeredCount = answeredFlags.filter(Boolean).length;

  return (
    <div className="mx-auto max-w-6xl">
      <TestHeader current={current} total={questions.length} remaining={remaining} answeredCount={answeredCount} />

      <div className="mt-4 grid gap-5 sm:mt-6 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <QuestionPanel
          question={question}
          value={answers[question.id]}
          onAnswer={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
          isFirst={current === 0}
          isLast={current === questions.length - 1}
          onPrevious={() => setCurrent((c) => Math.max(0, c - 1))}
          onNext={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
          onReview={() => setConfirming(true)}
        />

        <aside className="h-fit rounded-3xl border border-ink-900/8 bg-paper-2 p-4 sm:p-5 lg:sticky lg:top-44">
          <h2 className="mb-3 font-display text-lg font-bold sm:mb-4">Questions</h2>
          <QuestionNavigator total={questions.length} current={current} answered={answeredFlags} onGo={setCurrent} />
          <Button variant="primary" className="mt-6 w-full" onClick={() => setConfirming(true)} disabled={submitting}>
            Submit test
          </Button>
        </aside>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          {error}
        </p>
      )}

      {(confirming || submitting) && (
        <SubmitDialog
          submitting={submitting}
          answered={answeredCount}
          total={questions.length}
          onCancel={() => setConfirming(false)}
          onConfirm={finish}
        />
      )}
    </div>
  );
}

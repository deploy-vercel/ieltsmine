"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AnalysisView } from "@/components/writing/analysis-view";
import { Block, SentencePair } from "@/components/writing/parts";
import { AnswerBox } from "@/components/writing/translation-answer";
import { ScoreBadge, TranslationSetup } from "@/components/writing/translation-setup";
import { checkTranslation, newTranslationExercise } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { TranslationExercise, TranslationLevel, TranslationResult } from "@/types/writing";

export function TranslationPanel() {
  const [level, setLevel] = useState<TranslationLevel>("medium");
  const [topic, setTopic] = useState("any");
  const [source, setSource] = useState<"ai" | "saved">("ai");
  const [exercise, setExercise] = useState<TranslationExercise | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [busy, setBusy] = useState<"new" | "check" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function next() {
    setBusy("new");
    setError(null);
    setResult(null);
    try {
      setExercise(await newTranslationExercise(level, topic, source));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a new sentence.");
    } finally {
      setBusy(null);
    }
  }

  async function submit(answer: string) {
    if (!exercise) return;
    setBusy("check");
    setError(null);
    try {
      setResult(await checkTranslation(exercise.id, answer));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check your answer.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:p-8">
        <div className="mb-5" role="group" aria-label="Sentence source">
          <p className="text-sm font-bold">Sentences from</p>
          <div className="mt-2 flex flex-col rounded-xl border-2 border-ink-900/10 p-1 min-[480px]:flex-row">
            {(
              [
                { value: "ai", label: "🤖 New AI sentences" },
                { value: "saved", label: "💾 My saved translations" },
              ] as const
            ).map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setSource(s.value)}
                aria-pressed={source === s.value}
                className={cn(
                  "min-h-10 flex-1 rounded-lg px-2 py-2 text-sm font-semibold transition-colors",
                  source === s.value ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          {source === "saved" && (
            <p className="mt-2 text-sm text-ink-500">
              Level picks the model answer: Easy = Beginner, Medium = Medium, Hard = Advanced. Add texts in the{" "}
              <Link href="/translation" className="font-semibold text-gem-700 underline">
                Translation studio
              </Link>
              .
            </p>
          )}
        </div>
        <TranslationSetup level={level} topic={topic} onLevel={setLevel} onTopic={setTopic} />
        <div className="mt-5">
          <Button variant="gold" size="lg" onClick={next} disabled={busy !== null} className="w-full sm:w-auto">
            {busy === "new" ? "Creating…" : exercise ? "Next sentence →" : "Start test"}
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
            {error}
          </p>
        )}
      </section>

      {exercise && (
        <section key={exercise.id} className="animate-rise rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gem-600">Translate into English</p>
          <p className="bn mt-3 break-words rounded-2xl bg-gem-50 p-4 text-xl font-semibold leading-relaxed text-ink-900 sm:p-5 sm:text-2xl">{exercise.bangla}</p>
          {!result && <AnswerBox busy={busy === "check"} onSubmit={(answer) => void submit(answer)} />}
        </section>
      )}

      {result && exercise && (
        <AnalysisView
          key={exercise.id}
          original={result.answer}
          analysis={result.analysis}
          source="translation"
          header={
            <>
              {result.analysis.score !== undefined && <ScoreBadge score={result.analysis.score} />}
              <Block title="📖 Model translation" tone="gem">
                <SentencePair english={result.reference} />
              </Block>
            </>
          }
        />
      )}
    </div>
  );
}

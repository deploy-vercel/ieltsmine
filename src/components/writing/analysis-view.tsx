"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MarkedOriginal } from "@/components/writing/highlighted-text";
import { Block, MistakeList, SentencePair } from "@/components/writing/parts";
import { saveWriting } from "@/lib/api-client";
import type { WritingAnalysis, WritingSource } from "@/types/writing";

interface AnalysisViewProps {
  original: string;
  analysis: WritingAnalysis;
  source: WritingSource;
  /** Extra content shown above the details (e.g. the translation score). */
  header?: React.ReactNode;
}

export function AnalysisView({ original, analysis, source, header }: AnalysisViewProps) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setState("saving");
    setError(null);
    try {
      await saveWriting({
        source,
        original,
        corrected: analysis.corrected,
        bangla: analysis.bangla,
        advanced: analysis.advanced,
        advancedBangla: analysis.advancedBangla,
        mistakes: analysis.mistakes,
        upgrades: analysis.upgrades,
      });
      setState("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this.");
      setState("idle");
    }
  }

  const count = analysis.mistakes.length;

  return (
    <div className="animate-rise space-y-4" aria-live="polite">
      {header}

      <div
        className={`rounded-2xl px-5 py-4 text-sm font-semibold ${count === 0 ? "bg-gem-50 text-gem-700" : "bg-ore-100 text-ink-900"}`}
        role="status"
      >
        {count === 0
          ? "🎉 No mistakes found – your writing is correct!"
          : `We found ${count} ${count === 1 ? "mistake" : "mistakes"}. Check each one below and learn the fix.`}
      </div>

      {count > 0 && (
        <>
          <Block title="Your text – mistakes marked" tone="ink">
            <p className="text-base leading-relaxed sm:text-lg">
              <MarkedOriginal original={original} mistakes={analysis.mistakes} />
            </p>
          </Block>
          <Block title="What to fix" tone="ore">
            <MistakeList mistakes={analysis.mistakes} />
          </Block>
        </>
      )}

      <Block title="✅ Correct version" tone="gem">
        <SentencePair english={analysis.corrected} bangla={analysis.bangla} />
      </Block>

      {analysis.advanced && (
        <Block title="🚀 Advanced IELTS version (Band 8–9)" tone="ore">
          <SentencePair english={analysis.advanced} bangla={analysis.advancedBangla} />
          {analysis.upgrades.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Power words &amp; meanings</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {analysis.upgrades.map((u) => (
                  <li key={u.phrase} className="rounded-xl bg-ore-100/60 px-3 py-2 text-sm">
                    <span className="font-bold">{u.phrase}</span>
                    {u.meaning && <span className="bn ml-2 text-ink-700">{u.meaning}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Block>
      )}

      {analysis.tip && (
        <p className="rounded-2xl bg-ink-900 px-5 py-4 text-sm leading-relaxed text-ink-100">
          <b className="text-ore-400">💡 Tip: </b>
          {analysis.tip}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Button variant="dark" onClick={save} disabled={state !== "idle"}>
          {state === "saved" ? "✓ Saved to My Notes" : state === "saving" ? "Saving…" : "💾 Save this"}
        </Button>
        {error && (
          <p role="alert" className="text-sm font-semibold text-ruby-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

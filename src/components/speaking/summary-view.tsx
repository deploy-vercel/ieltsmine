"use client";

import { useState } from "react";
import { SummaryScores } from "@/components/speaking/summary-scores";
import { SummarySections } from "@/components/speaking/summary-sections";
import { Button } from "@/components/ui/button";
import { saveSpeaking } from "@/lib/api-client";
import type { ChatMessage, SpeakingSetup, SpeakingSummary } from "@/types/speaking";

interface SummaryViewProps {
  setup: SpeakingSetup;
  summary: SpeakingSummary;
  messages: ChatMessage[];
  seconds: number;
  onResume: () => void;
  onDiscard: () => void;
}

export function SummaryView({ setup, summary, messages, seconds, onResume, onDiscard }: SummaryViewProps) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const turns = messages.filter((m) => m.role === "user").length;

  async function save() {
    setState("saving");
    setError(null);
    try {
      await saveSpeaking({ ...setup, turns, durationSeconds: seconds, transcript: messages, summary });
      setState("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this conversation.");
      setState("idle");
    }
  }

  return (
    <div className="animate-rise space-y-4" aria-live="polite">
      <SummaryScores summary={summary} />
      <SummarySections summary={summary} />

      <section className="rounded-2xl border-2 border-dashed border-ink-900/15 bg-white p-4 sm:p-5">
        <p className="font-semibold">
          {state === "saved"
            ? "Saved! Find it in the “Saved sessions” tab."
            : "Keep this conversation? Save it, or discard it – nothing is stored unless you save."}
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Button variant="dark" onClick={save} disabled={state !== "idle"}>
            {state === "saved" ? "✓ Saved" : state === "saving" ? "Saving…" : "💾 Save this session"}
          </Button>
          <Button variant="outline" onClick={onDiscard} disabled={state === "saving"}>
            {state === "saved" ? "Start a new conversation" : "🗑 Discard & start new"}
          </Button>
          {state === "idle" && (
            <Button variant="ghost" onClick={onResume}>
              ← Back to the conversation
            </Button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-ruby-700">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}

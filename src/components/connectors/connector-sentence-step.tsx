"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConnectorSentenceFeedback } from "@/components/connectors/connector-sentence-feedback";
import { checkConnectorSentence } from "@/lib/api-client";
import type { ConnectorSentenceResult } from "@/types/connector";

interface Props {
  connectorId: number;
  connector: string;
  isLast: boolean;
  onNext: () => void;
}

/** Step 2: the student writes a sentence; AI marks the mistakes and gives the correct sentence. */
export function ConnectorSentenceStep({ connectorId, connector, isLast, onNext }: Props) {
  const [sentence, setSentence] = useState("");
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<ConnectorSentenceResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check(event: React.FormEvent) {
    event.preventDefault();
    setChecking(true);
    setError(null);
    try {
      setFeedback(await checkConnectorSentence(connectorId, sentence.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check your sentence.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={check} className="space-y-3 border-t border-ink-900/8 pt-5">
        <label htmlFor="connector-sentence" className="block text-xs font-bold uppercase tracking-[0.18em] text-gem-600">
          Step 2 · Write your own sentence using “{connector}”
        </label>
        <textarea
          id="connector-sentence"
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          rows={3}
          maxLength={400}
          disabled={checking}
          placeholder="Write one sentence here…"
          className="w-full rounded-xl border-2 border-ink-900/10 bg-paper px-4 py-3 text-base outline-none focus:border-gem-500 focus:bg-white disabled:opacity-60"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" variant="primary" disabled={checking || sentence.trim().length < 5}>
            {checking ? "Checking…" : feedback ? "Check again" : "Check my sentence"}
          </Button>
          {!feedback && (
            <Button type="button" variant="ghost" onClick={onNext} disabled={checking}>
              {isLast ? "Skip & finish" : "Skip to next question"}
            </Button>
          )}
        </div>
        {checking && (
          <p role="status" className="flex items-center gap-3 text-sm font-semibold text-ink-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
            AI is checking your sentence…
          </p>
        )}
      </form>

      {error && (
        <p role="alert" className="rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          {error}
        </p>
      )}

      {feedback && (
        <>
          <ConnectorSentenceFeedback result={feedback} />
          <Button variant="dark" size="lg" onClick={onNext}>
            {isLast ? "Finish test" : "Next question →"}
          </Button>
        </>
      )}
    </div>
  );
}

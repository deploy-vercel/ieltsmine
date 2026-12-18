"use client";

import { useCallback, useEffect, useState } from "react";
import { Conversation } from "@/components/speaking/conversation";
import { SpeakingSetupForm } from "@/components/speaking/speaking-setup";
import { SummaryView } from "@/components/speaking/summary-view";
import { useSpeakingSession } from "@/components/speaking/use-speaking-session";
import { Button } from "@/components/ui/button";
import type { SpeakingSetup, SpeakingTurnResult } from "@/types/speaking";

/** The live practice flow: setup → conversation → AI summary (save or discard). */
export function SpeakingClient() {
  const session = useSpeakingSession();
  const { phase, setup, messages, busy, error, summary, summaryBusy, summaryError, seconds } = session;
  const [opening, setOpening] = useState<SpeakingTurnResult | null>(null);

  const startWith = useCallback(
    async (next: SpeakingSetup) => {
      setOpening(null);
      setOpening(await session.start(next));
    },
    // `session.start` is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session.start],
  );

  // Warn before closing the tab in the middle of a conversation (nothing is saved automatically).
  const inChat = phase === "chat" && messages.some((m) => m.role === "user");
  useEffect(() => {
    if (!inChat) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [inChat]);

  const discard = useCallback(() => {
    setOpening(null);
    session.reset();
  }, [session]);

  if (phase === "setup" || !setup) {
    return <SpeakingSetupForm onStart={startWith} starting={busy} />;
  }

  if (phase === "chat") {
    return (
      <Conversation
        setup={setup}
        messages={messages}
        busy={busy}
        error={error}
        opening={opening}
        onSend={session.send}
        onEnd={session.finish}
        onRetryStart={() => void startWith(setup)}
      />
    );
  }

  if (summaryBusy || (!summary && !summaryError)) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border border-ink-900/8 bg-white p-8 text-center shadow-card sm:p-12">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-gem-500 border-t-transparent" />
        <p className="font-display text-xl font-semibold">Buddy is writing your progress report…</p>
        <p className="text-sm text-ink-500">Looking at every sentence you said. This takes a few seconds.</p>
      </div>
    );
  }

  if (summaryError || !summary) {
    return (
      <div role="alert" className="space-y-4 rounded-3xl border border-ore-300 bg-ore-100 p-6">
        <p className="font-semibold">{summaryError ?? "Could not write your summary."}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button variant="dark" onClick={() => void session.retrySummary()}>
            Try again
          </Button>
          <Button variant="ghost" onClick={session.resume}>
            ← Back to the conversation
          </Button>
          <Button variant="ghost" onClick={discard}>
            Discard
          </Button>
        </div>
      </div>
    );
  }

  return <SummaryView setup={setup} summary={summary} messages={messages} seconds={seconds} onResume={session.resume} onDiscard={discard} />;
}

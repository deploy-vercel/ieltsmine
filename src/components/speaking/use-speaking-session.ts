"use client";

import { useCallback, useRef, useState } from "react";
import { fetchSpeakingSummary, speakingTurn } from "@/lib/api-client";
import type { ChatMessage, SpeakingSetup, SpeakingSummary, SpeakingTurnResult } from "@/types/speaking";

export type Phase = "setup" | "chat" | "summary";

export interface HeardInfo {
  confidence?: number;
  alternatives: string[];
}

/** The server accepts 200 messages; stop a little earlier so a summary is always possible. */
export const MAX_MESSAGES = 180;

let counter = 0;
const newId = () => `m${Date.now().toString(36)}${(counter++).toString(36)}`;
const message = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/**
 * Owns the whole conversation: the full message list is kept here and sent with every turn,
 * so the AI always has the complete context. Nothing is stored anywhere until the student saves.
 */
export function useSpeakingSession() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [setup, setSetup] = useState<SpeakingSetup | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SpeakingSummary | null>(null);
  const [summaryBusy, setSummaryBusy] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);

  const messagesRef = useRef<ChatMessage[]>([]);
  const setupRef = useRef<SpeakingSetup | null>(null);
  const busyRef = useRef(false);
  const epoch = useRef(0);
  const startedAt = useRef(0);

  const commit = useCallback((next: ChatMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const reset = useCallback(() => {
    epoch.current += 1;
    busyRef.current = false;
    messagesRef.current = [];
    setupRef.current = null;
    setPhase("setup");
    setSetup(null);
    setMessages([]);
    setBusy(false);
    setError(null);
    setSummary(null);
    setSummaryBusy(false);
    setSummaryError(null);
    setSeconds(0);
  }, []);

  /** Starts a conversation; resolves with the buddy's opening line (or null on failure). */
  const start = useCallback(
    async (next: SpeakingSetup): Promise<SpeakingTurnResult | null> => {
      reset();
      const mine = epoch.current;
      setupRef.current = next;
      setSetup(next);
      setPhase("chat");
      startedAt.current = Date.now();
      busyRef.current = true;
      setBusy(true);
      try {
        const result = await speakingTurn({ ...next, history: [] });
        if (mine !== epoch.current) return null;
        commit([{ id: newId(), role: "assistant", content: result.reply }]);
        return result;
      } catch (err) {
        if (mine === epoch.current) setError(message(err, "Could not start the conversation."));
        return null;
      } finally {
        if (mine === epoch.current) {
          busyRef.current = false;
          setBusy(false);
        }
      }
    },
    [commit, reset],
  );

  /** Sends one student message; resolves with the buddy's turn (or null on failure). */
  const send = useCallback(
    async (text: string, heard?: HeardInfo): Promise<SpeakingTurnResult | null> => {
      const content = text.trim();
      const current = setupRef.current;
      if (!content || !current || busyRef.current) return null;
      if (messagesRef.current.length >= MAX_MESSAGES) {
        setError("This conversation is getting very long. Press “End & get summary” to see your report.");
        return null;
      }

      const mine = epoch.current;
      const history = messagesRef.current.map(({ role, content: c }) => ({ role, content: c }));
      const userMessage: ChatMessage = { id: newId(), role: "user", content, spoken: Boolean(heard) };
      commit([...messagesRef.current, userMessage]);
      busyRef.current = true;
      setBusy(true);
      setError(null);

      try {
        const result = await speakingTurn({
          ...current,
          history,
          userText: content,
          ...(heard ? { heard: { confidence: heard.confidence, alternatives: heard.alternatives } } : {}),
        });
        if (mine !== epoch.current) return null;
        commit([
          ...messagesRef.current.map((m) =>
            m.id === userMessage.id
              ? { ...m, feedback: result.feedback ?? undefined, spokenFeedback: result.spokenFeedback || undefined }
              : m,
          ),
          { id: newId(), role: "assistant", content: result.reply },
        ]);
        return result;
      } catch (err) {
        if (mine === epoch.current) {
          commit(messagesRef.current.filter((m) => m.id !== userMessage.id));
          setError(message(err, "Could not get a reply. Please try again."));
        }
        return null;
      } finally {
        if (mine === epoch.current) {
          busyRef.current = false;
          setBusy(false);
        }
      }
    },
    [commit],
  );

  const loadSummary = useCallback(async () => {
    const current = setupRef.current;
    if (!current) return;
    const mine = epoch.current;
    const all = messagesRef.current;
    setSummaryBusy(true);
    setSummaryError(null);
    try {
      const response = await fetchSpeakingSummary({
        ...current,
        transcript: all.map(({ role, content }) => ({ role, content })),
        feedback: all
          .filter((m) => m.role === "user")
          .slice(-60)
          .map((m) => ({
            said: m.content,
            corrected: m.feedback?.corrected ?? m.content,
            spoken: Boolean(m.spoken),
            mistakes: (m.feedback?.mistakes ?? []).map(({ wrong, correct, type }) => ({ wrong, correct, type })),
            pronunciation: (m.feedback?.pronunciation ?? []).map((p) => p.word),
          })),
        durationSeconds: Math.max(0, Math.round((Date.now() - startedAt.current) / 1000)),
      });
      if (mine === epoch.current) setSummary(response.summary);
    } catch (err) {
      if (mine === epoch.current) setSummaryError(message(err, "Could not write your summary."));
    } finally {
      if (mine === epoch.current) setSummaryBusy(false);
    }
  }, []);

  /** Ends the conversation and asks the AI for the progress report. */
  const finish = useCallback(async () => {
    if (busyRef.current || !messagesRef.current.some((m) => m.role === "user")) return;
    setSeconds(Math.max(0, Math.round((Date.now() - startedAt.current) / 1000)));
    setPhase("summary");
    await loadSummary();
  }, [loadSummary]);

  /** Back to the conversation after opening the summary (e.g. pressed End by mistake). */
  const resume = useCallback(() => {
    epoch.current += 1;
    setPhase("chat");
    setSummary(null);
    setSummaryBusy(false);
    setSummaryError(null);
  }, []);

  return {
    phase,
    setup,
    messages,
    busy,
    error,
    setError,
    summary,
    summaryBusy,
    summaryError,
    seconds,
    start,
    send,
    finish,
    retrySummary: loadSummary,
    resume,
    reset,
  };
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSpeechInput } from "@/components/writing/use-speech-input";
import { cn } from "@/lib/cn";

const MAX = 700;

interface AnswerBoxProps {
  busy: boolean;
  onSubmit: (answer: string) => void;
}

/** The English answer box (typed or spoken) shown under a Bangla sentence. */
export function AnswerBox({ busy, onSubmit }: AnswerBoxProps) {
  const [answer, setAnswer] = useState("");
  const speech = useSpeechInput((spoken) =>
    setAnswer((prev) => `${prev && !/\s$/.test(prev) ? `${prev} ` : prev}${spoken}`.slice(0, MAX)),
  );

  function submit() {
    if (speech.listening) speech.stop();
    onSubmit(answer.trim());
  }

  return (
    <>
      <label htmlFor="translation-answer" className="mt-6 block text-sm font-bold">
        Your English translation
      </label>
      <textarea
        id="translation-answer"
        value={answer}
        onChange={(e) => setAnswer(e.target.value.slice(0, MAX))}
        rows={4}
        disabled={busy}
        spellCheck={false}
        placeholder="Write the English translation here…"
        className="mt-2 w-full min-w-0 resize-y rounded-xl border-2 border-ink-900/10 bg-paper p-3 text-base leading-relaxed outline-none focus:border-gem-500 focus:bg-white disabled:opacity-60 sm:p-4 sm:text-lg"
      />
      {speech.listening && speech.interim && (
        <p className="mt-2 rounded-lg bg-gem-50 px-3 py-2 text-sm italic text-gem-700">{speech.interim}…</p>
      )}
      {speech.error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-ruby-700">
          {speech.error}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Button variant="primary" size="lg" onClick={submit} disabled={busy || answer.trim().length < 2}>
          {busy ? "Checking…" : "Submit answer"}
        </Button>
        {speech.supported && (
          <button
            type="button"
            onClick={speech.listening ? speech.stop : speech.start}
            disabled={busy}
            aria-pressed={speech.listening}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-50",
              speech.listening ? "bg-ruby-500 text-white" : "border-2 border-ink-900/15 bg-white hover:border-gem-500",
            )}
          >
            <span className={cn(speech.listening && "animate-pulse")} aria-hidden="true">
              🎤
            </span>
            {speech.listening ? "Stop" : "Speak"}
          </button>
        )}
      </div>
      {busy && (
        <p role="status" className="mt-4 flex items-center gap-3 text-sm font-semibold text-ink-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
          AI is marking your answer…
        </p>
      )}
    </>
  );
}

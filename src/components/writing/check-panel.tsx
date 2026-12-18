"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { AnalysisView } from "@/components/writing/analysis-view";
import { useSpeechInput } from "@/components/writing/use-speech-input";
import { checkWriting } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { WritingAnalysis } from "@/types/writing";

const MAX = 700;

export function CheckPanel() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ original: string; analysis: WritingAnalysis } | null>(null);

  const append = useCallback((spoken: string) => {
    setText((prev) => {
      const joined = prev && !/\s$/.test(prev) ? `${prev} ${spoken}` : `${prev}${spoken}`;
      return joined.slice(0, MAX);
    });
  }, []);
  const speech = useSpeechInput(append);

  async function check() {
    if (speech.listening) speech.stop();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await checkWriting(text.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check your writing.");
    } finally {
      setBusy(false);
    }
  }

  const ready = text.trim().length >= 3;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:p-8">
        <label htmlFor="writing-text" className="block text-sm font-bold">
          Write or speak your English
        </label>
        <div className="relative mt-2">
          <textarea
            id="writing-text"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX))}
            rows={6}
            disabled={busy}
            spellCheck={false}
            placeholder="e.g. Many peoples thinks that technology make life more easy."
            className="w-full min-w-0 resize-y rounded-xl border-2 border-ink-900/10 bg-paper p-3 text-base leading-relaxed outline-none focus:border-gem-500 focus:bg-white disabled:opacity-60 sm:p-4 sm:text-lg"
          />
          {speech.listening && speech.interim && (
            <p className="pointer-events-none mt-2 rounded-lg bg-gem-50 px-3 py-2 text-sm italic text-gem-700">{speech.interim}…</p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {speech.supported ? (
              <button
                type="button"
                onClick={speech.listening ? speech.stop : speech.start}
                disabled={busy}
                aria-pressed={speech.listening}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-50",
                  speech.listening ? "bg-ruby-500 text-white" : "border-2 border-ink-900/15 bg-white text-ink-900 hover:border-gem-500",
                )}
              >
                <span className={cn(speech.listening && "animate-pulse")} aria-hidden="true">
                  🎤
                </span>
                {speech.listening ? "Stop speaking" : "Speak"}
              </button>
            ) : (
              <p className="text-xs text-ink-400">Voice input works in Chrome, Edge and Safari.</p>
            )}
            {text && (
              <Button variant="ghost" size="sm" onClick={() => { setText(""); setResult(null); setError(null); }} disabled={busy}>
                Clear
              </Button>
            )}
          </div>
          <span className={cn("text-xs", text.length > MAX - 50 ? "font-bold text-ruby-700" : "text-ink-400")}>
            {text.length}/{MAX}
          </span>
        </div>

        {speech.error && (
          <p role="alert" className="mt-3 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
            {speech.error}
          </p>
        )}

        <div className="mt-5">
          <Button variant="primary" size="lg" onClick={check} disabled={busy || !ready} className="w-full sm:w-auto">
            {busy ? "Checking…" : "✔ Check my writing"}
          </Button>
        </div>
        {busy && (
          <p role="status" className="mt-4 flex items-center gap-3 text-sm font-semibold text-ink-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
            AI is reading your writing carefully…
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
            {error}
          </p>
        )}
      </section>

      {result && <AnalysisView key={result.analysis.corrected + result.original} original={result.original} analysis={result.analysis} source="check" />}
    </div>
  );
}

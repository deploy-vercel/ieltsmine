"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { createTest } from "@/lib/api-client";
import { cn } from "@/lib/cn";

const QUESTION_PRESETS = [10, 20, 30, 50];
const MINUTE_PRESETS = [5, 10, 15, 30];
const LIMITS = { q: [5, 50], m: [1, 120] } as const;

function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
  presets,
  min,
  max,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  presets: number[];
  min: number;
  max: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold text-ink-900">
        {label}
      </label>
      <p className="text-xs text-ink-500">{hint}</p>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 3))}
        aria-describedby={`${id}-range`}
        className="mt-2 h-12 w-full rounded-xl border-2 border-ink-900/10 bg-paper px-4 text-lg font-semibold outline-none focus:border-gem-500 focus:bg-white"
      />
      <p id={`${id}-range`} className="sr-only">
        Between {min} and {max}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(String(preset))}
            className={cn(
              "min-h-10 min-w-12 rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 transition-colors",
              value === String(preset)
                ? "bg-gem-500 text-white ring-gem-500"
                : "bg-white text-ink-700 ring-ink-900/10 hover:bg-gem-50",
            )}
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TestSetupDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [questions, setQuestions] = useState("10");
  const [minutes, setMinutes] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function start(event: React.FormEvent) {
    event.preventDefault();
    const q = Number(questions);
    const m = Number(minutes);
    if (!Number.isInteger(q) || q < LIMITS.q[0] || q > LIMITS.q[1]) {
      return setError(`Choose between ${LIMITS.q[0]} and ${LIMITS.q[1]} questions.`);
    }
    if (!Number.isInteger(m) || m < LIMITS.m[0] || m > LIMITS.m[1]) {
      return setError(`Choose a duration between ${LIMITS.m[0]} and ${LIMITS.m[1]} minutes.`);
    }
    setError(null);
    setBusy(true);
    try {
      const test = await createTest(q, m);
      router.push(`/vocabulary/test/${test.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the test.");
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      className="m-auto max-h-[92dvh] w-[min(94vw,34rem)] overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 shadow-lift backdrop:bg-ink-950/60 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={start} className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gem-600">Vocabulary test</p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Set up your test</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-ink-900/5">
            ✕
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-500">
          Questions are randomly built from the vocabulary library: meaning, synonym, antonym, fill-in-the-blank and
          matching.
        </p>

        <div className="mt-5 grid gap-5 sm:mt-6 sm:grid-cols-2 sm:gap-6">
          <NumberField
            id="question-count"
            label="Total questions"
            hint="5 – 50"
            value={questions}
            onChange={setQuestions}
            presets={QUESTION_PRESETS}
            min={LIMITS.q[0]}
            max={LIMITS.q[1]}
          />
          <NumberField
            id="duration"
            label="Duration (minutes)"
            hint="1 – 120"
            value={minutes}
            onChange={setMinutes}
            presets={MINUTE_PRESETS}
            min={LIMITS.m[0]}
            max={LIMITS.m[1]}
          />
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:mt-8 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="gold" size="lg" disabled={busy}>
            {busy ? "Building your test…" : "Start test"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

"use client";

import { cn } from "@/lib/cn";
import type { AnswerValue, ChoiceQuestion, FillBlankQuestion, MatchQuestion } from "@/types/test";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function ChoiceInput({
  question,
  value,
  onChange,
}: {
  question: ChoiceQuestion;
  value: AnswerValue | undefined;
  onChange: (value: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={question.prompt} className="grid gap-3">
      {question.options.map((option, index) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option)}
            className={cn(
              "bn flex min-h-14 items-center gap-3 rounded-2xl border-2 p-3 text-left text-base font-semibold transition-all duration-150 sm:gap-4 sm:p-4 sm:text-lg",
              selected
                ? "border-gem-500 bg-gem-50 text-ink-900 shadow-card"
                : "border-ink-900/10 bg-white hover:-translate-y-0.5 hover:border-gem-300",
            )}
          >
            <span
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold",
                selected ? "bg-gem-500 text-white" : "bg-ink-900/5 text-ink-700",
              )}
            >
              {LETTERS[index]}
            </span>
            <span className="min-w-0 break-words">{option}</span>
          </button>
        );
      })}
    </div>
  );
}

export function FillBlankInput({
  question,
  value,
  onChange,
}: {
  question: FillBlankQuestion;
  value: AnswerValue | undefined;
  onChange: (value: string) => void;
}) {
  const text = typeof value === "string" ? value : "";
  return (
    <div>
      <div className="rounded-2xl bg-gem-50 p-4 ring-1 ring-gem-200 sm:p-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gem-700">Clues</p>
        <p className="bn mt-2 text-lg font-semibold sm:text-xl">{question.clues.meaning}</p>
        {question.clues.synonyms.length > 0 && (
          <p className="mt-2 text-sm text-ink-500">Similar to: {question.clues.synonyms.join(", ")}</p>
        )}
        <p className="mt-4 break-all font-mono text-xl font-bold tracking-widest text-ink-900 sm:text-2xl" aria-label={`${question.length} letters`}>
          {question.pattern}
        </p>
        <p className="mt-1 text-xs text-ink-500">{question.length} letters</p>
      </div>
      <label htmlFor={`fill-${question.id}`} className="mt-5 block text-sm font-bold">
        Your answer
      </label>
      <input
        id={`fill-${question.id}`}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        maxLength={60}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="Type the English word"
        className="mt-2 h-14 w-full min-w-0 rounded-xl border-2 border-ink-900/10 bg-white px-4 text-lg font-semibold outline-none focus:border-gem-500 sm:text-xl"
      />
    </div>
  );
}

export function MatchInput({
  question,
  value,
  onChange,
}: {
  question: MatchQuestion;
  value: AnswerValue | undefined;
  onChange: (value: Record<string, string>) => void;
}) {
  const chosen: Record<string, string> = typeof value === "object" && value !== null ? value : {};

  function choose(word: string, meaning: string) {
    const next = { ...chosen };
    if (meaning === "") delete next[word];
    else {
      // A meaning can only be used once: free it from any other word.
      for (const key of Object.keys(next)) if (next[key] === meaning) delete next[key];
      next[word] = meaning;
    }
    onChange(next);
  }

  return (
    <div className="grid gap-3">
      {question.words.map((word) => (
        <div key={word} className="grid items-center gap-2 rounded-2xl border-2 border-ink-900/10 bg-white p-3 sm:grid-cols-[1fr_1.4fr] sm:gap-4">
          <p className="break-words font-display text-xl font-bold capitalize">{word}</p>
          <select
            aria-label={`Meaning of ${word}`}
            value={chosen[word] ?? ""}
            onChange={(e) => choose(word, e.target.value)}
            className={cn(
              "bn h-12 w-full min-w-0 rounded-xl border-2 bg-paper px-3 text-base font-semibold outline-none focus:border-gem-500",
              chosen[word] ? "border-gem-400" : "border-ink-900/10",
            )}
          >
            <option value="">Choose meaning…</option>
            {question.meanings.map((meaning) => {
              const takenBy = Object.keys(chosen).find((k) => chosen[k] === meaning && k !== word);
              return (
                <option key={meaning} value={meaning}>
                  {meaning}
                  {takenBy ? ` (used for ${takenBy})` : ""}
                </option>
              );
            })}
          </select>
        </div>
      ))}
    </div>
  );
}

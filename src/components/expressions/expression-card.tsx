"use client";

import { SpeakButton } from "@/components/ui/speak-button";
import { Badge } from "@/components/ui/section";
import type { ExpressionEntry } from "@/types/expression";

/** One expression / idiom: phrase, Bangla meaning, example sentence, and a link to the source sheet. */
export function ExpressionCard({ entry }: { entry: ExpressionEntry }) {
  return (
    <article className="animate-rise flex min-w-0 flex-col rounded-2xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-7 min-w-7 place-items-center rounded-full bg-ink-900 px-2 text-xs font-bold text-white">
          {entry.position}
        </span>
        <Badge tone={entry.kind === "idiom" ? "ore" : "gem"}>{entry.kind === "idiom" ? "Idiom" : "Expression"}</Badge>
      </div>

      <div className="mt-3 flex items-start gap-2">
        <h3 className="min-w-0 flex-1 break-words font-display text-xl font-bold leading-snug">{entry.phrase}</h3>
        <SpeakButton text={entry.phrase.replace(/\.\.\./g, "")} label={`Hear ${entry.phrase}`} slow />
      </div>
      <p className="bn mt-1.5 text-lg font-semibold leading-snug text-gem-600">{entry.meaning}</p>

      <p className="mt-3 flex-1 rounded-xl bg-paper px-3 py-2.5 text-sm italic leading-relaxed text-ink-700">
        “{entry.example}”
        <SpeakButton text={entry.example} label="Hear the example sentence" className="ml-1 inline-grid h-8 w-8 align-middle text-base" />
      </p>

      <p className="mt-3 min-w-0 break-words text-xs text-ink-500">
        {entry.category} <span className="bn">({entry.categoryBn})</span>
      </p>
    </article>
  );
}

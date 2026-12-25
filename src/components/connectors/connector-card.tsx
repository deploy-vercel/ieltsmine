"use client";

import { SpeakButton } from "@/components/ui/speak-button";
import type { ConnectorEntry } from "@/types/connector";

/** One connector: phrase, Bangla meaning, example sentence and its category. */
export function ConnectorCard({ entry }: { entry: ConnectorEntry }) {
  return (
    <article className="animate-rise flex min-w-0 flex-col rounded-2xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-7 min-w-7 place-items-center rounded-full bg-ink-900 px-2 text-xs font-bold text-white">
          {entry.position}
        </span>
      </div>

      <div className="mt-3 flex items-start gap-2">
        <h3 className="min-w-0 flex-1 break-words font-display text-xl font-bold leading-snug">{entry.connector}</h3>
        <SpeakButton text={entry.connector.replace(/\.\.\./g, "")} label={`Hear ${entry.connector}`} slow />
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

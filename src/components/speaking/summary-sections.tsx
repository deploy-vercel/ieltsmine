"use client";

import { Block, MistakeList } from "@/components/writing/parts";
import { speak } from "@/lib/speak";
import type { SpeakingSummary } from "@/types/speaking";

/** The written report: overview, strengths, mistakes with fixes, patterns, words and next steps. */
export function SummarySections({ summary }: { summary: SpeakingSummary }) {
  return (
    <>
      <Block title="How you did" tone="ink">
        <p className="text-lg leading-relaxed">{summary.overall}</p>
        {summary.overallBn && <p className="bn mt-3 border-t border-ink-900/5 pt-3 text-lg text-ink-500">{summary.overallBn}</p>}
      </Block>

      {summary.strengths.length > 0 && (
        <Block title="👍 What you did well" tone="gem">
          <ul className="list-disc space-y-1 pl-5">
            {summary.strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Block>
      )}

      {summary.mistakes.length > 0 ? (
        <Block title="❌ Your mistakes and the correct form" tone="ore">
          <MistakeList mistakes={summary.mistakes} />
        </Block>
      ) : (
        <p className="rounded-2xl bg-gem-50 px-5 py-4 text-sm font-semibold text-gem-700">🎉 No clear grammar mistakes in this conversation.</p>
      )}

      {summary.patterns.length > 0 && (
        <Block title="🔁 Patterns to work on – and how" tone="ore">
          <ul className="space-y-4">
            {summary.patterns.map((p) => (
              <li key={p.title}>
                <p className="font-bold">{p.title}</p>
                <p className="mt-1 text-sm text-ink-700">{p.explanation}</p>
                <p className="mt-1 rounded-lg bg-gem-50 px-3 py-2 text-sm text-gem-700">
                  <b>How to improve: </b>
                  {p.howToImprove}
                </p>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {summary.pronunciation.length > 0 && (
        <Block title="🗣️ Words to practise saying" tone="ink">
          <ul className="grid gap-2 sm:grid-cols-2">
            {summary.pronunciation.map((p) => (
              <li key={p.word} className="rounded-xl bg-ruby-50 px-3 py-2 text-sm">
                <b className="text-base">{p.word}</b>
                <button type="button" onClick={() => speak(p.word, { rate: 0.7 })} aria-label={`Hear ${p.word}`} className="ml-2 opacity-60 hover:opacity-100">
                  🔊
                </button>
                <span className="block text-ink-700">{p.tip}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {summary.vocabulary.length > 0 && (
        <Block title="🚀 Power words to learn" tone="ore">
          <ul className="grid gap-2 sm:grid-cols-2">
            {summary.vocabulary.map((v) => (
              <li key={v.phrase} className="rounded-xl bg-ore-100/60 px-3 py-2 text-sm">
                <b className="text-base">{v.phrase}</b> {v.meaning && <span className="bn text-ink-700">{v.meaning}</span>}
                {v.example && <span className="mt-0.5 block italic text-ink-700">“{v.example}”</span>}
              </li>
            ))}
          </ul>
        </Block>
      )}

      {(summary.nextSteps.length > 0 || summary.practiceTask) && (
        <Block title="🎯 What to do next" tone="gem">
          {summary.nextSteps.length > 0 && (
            <ol className="list-decimal space-y-1 pl-5">
              {summary.nextSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          )}
          {summary.practiceTask && (
            <p className="mt-3 rounded-xl bg-ink-900 px-4 py-3 text-sm text-ink-100">
              <b className="text-ore-400">Next practice: </b>
              {summary.practiceTask}
            </p>
          )}
        </Block>
      )}
    </>
  );
}

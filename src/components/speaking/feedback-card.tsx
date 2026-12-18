"use client";

import { MistakeList } from "@/components/writing/parts";
import { speak } from "@/lib/speak";
import type { SpeakingFeedback } from "@/types/speaking";

function Say({ text, label, slow }: { text: string; label: string; slow?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => speak(text, { rate: slow ? 0.7 : 0.9 })}
      aria-label={label}
      className="ml-1 inline-grid h-9 w-9 place-items-center align-middle text-base opacity-70 hover:opacity-100"
    >
      🔊
    </button>
  );
}

/** The coaching shown under a student's message: what was wrong, the right sentence, a Band 8–9 version, pronunciation. */
export function FeedbackCard({ feedback }: { feedback: SpeakingFeedback }) {
  const { mistakes, pronunciation } = feedback;
  const nothing = feedback.isCorrect && pronunciation.length === 0;

  return (
    <div className="mt-2 min-w-0 space-y-3 break-words rounded-2xl border border-ink-900/8 bg-white p-3 text-left text-ink-900 shadow-card sm:p-4">
      {feedback.isCorrect ? (
        <p className="text-sm font-semibold text-gem-700">✅ {feedback.praise || "That was correct – well done!"}</p>
      ) : (
        <>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ore-600">What to fix</p>
          <MistakeList mistakes={mistakes} />
          <div className="rounded-xl bg-gem-50 px-3 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gem-600">✅ Say it like this</p>
            <p className="mt-1 text-base font-medium">
              {feedback.corrected}
              <Say text={feedback.corrected} label="Listen to the correct sentence" />
            </p>
          </div>
        </>
      )}

      {feedback.advanced && (
        <div className="rounded-xl bg-ore-100/60 px-3 py-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ore-600">🚀 Advanced IELTS way</p>
          <p className="mt-1 text-base font-medium">
            {feedback.advanced}
            <Say text={feedback.advanced} label="Listen to the advanced sentence" />
          </p>
          {feedback.upgrades.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {feedback.upgrades.map((u) => (
                <li key={u.phrase} className="rounded-lg bg-white/70 px-2 py-1 text-sm">
                  <b>{u.phrase}</b> {u.meaning && <span className="bn text-ink-700">{u.meaning}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {pronunciation.length > 0 && (
        <div className="rounded-xl bg-ruby-50 px-3 py-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ruby-700">🗣️ Pronunciation</p>
          <ul className="mt-2 space-y-2">
            {pronunciation.map((p) => (
              <li key={p.word} className="text-sm">
                <b className="text-base">{p.word}</b>
                {p.say && <span className="ml-2 rounded bg-white px-1.5 py-0.5 font-mono text-xs">{p.say}</span>}
                <Say text={p.word} label={`Hear how to say ${p.word}`} slow />
                {p.repeat && <span className="ml-2 rounded-full bg-ruby-500 px-2 py-0.5 text-[11px] font-bold text-white">say it again</span>}
                <span className="mt-0.5 block text-ink-700">
                  {p.issue}
                  {p.issue && p.tip ? " – " : ""}
                  {p.tip}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {nothing && !feedback.advanced && <p className="text-sm text-ink-500">Keep going!</p>}
    </div>
  );
}

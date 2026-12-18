import type { SpeakingSummary } from "@/types/speaking";

const SCORE_LABELS: Array<[keyof SpeakingSummary["scores"], string]> = [
  ["fluency", "Fluency"],
  ["grammar", "Grammar"],
  ["vocabulary", "Vocabulary"],
  ["pronunciation", "Pronunciation"],
];

export function SummaryScores({ summary }: { summary: SpeakingSummary }) {
  return (
    <div className="rounded-3xl bg-ink-900 p-4 text-white sm:p-6">
      <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Estimated band</p>
          <p className="font-display text-5xl font-bold text-gem-300 sm:text-6xl">{summary.estimatedBand.toFixed(1)}</p>
        </div>
        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
          {SCORE_LABELS.map(([key, label]) => {
            const value = summary.scores[key];
            return (
              <div key={key} className="rounded-xl bg-white/10 px-3 py-2">
                <dt className="text-xs text-ink-200">{label}</dt>
                <dd className="text-xl font-bold">{value === null ? "–" : value.toFixed(1)}</dd>
              </div>
            );
          })}
        </dl>
      </div>
      <p className="mt-4 text-xs text-ink-200">
        AI estimate from this conversation only – not an official IELTS score. Pronunciation is judged from what the browser could recognise,
        so treat it as a guide.
      </p>
    </div>
  );
}

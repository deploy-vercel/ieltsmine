import { Badge } from "@/components/ui/section";
import { QUESTION_TYPE_LABELS } from "@/lib/question-labels";
import type { AiExplanation, QuestionReview } from "@/types/test";

function Row({ label, tone, children }: { label: string; tone: "ruby" | "gem" | "ink"; children: React.ReactNode }) {
  const styles = {
    ruby: "border-ruby-200 bg-ruby-50 text-ruby-700",
    gem: "border-gem-200 bg-gem-50 text-gem-700",
    ink: "border-ink-200 bg-paper-2 text-ink-700",
  };
  return (
    <div className={`min-w-0 break-words rounded-xl border p-3 sm:p-4 ${styles[tone]}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.18em]">{label}</p>
      <div className="bn mt-1 text-base font-semibold text-ink-900">{children}</div>
    </div>
  );
}

export function ReviewCard({ review, ai }: { review: QuestionReview; ai?: AiExplanation }) {
  const unanswered = review.status === "unanswered";

  return (
    <article className="rounded-2xl border border-ink-900/8 bg-white p-4 shadow-card sm:p-6">
      <header className="flex flex-wrap items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-sm font-bold text-white">
          {review.number}
        </span>
        <Badge tone={unanswered ? "ore" : "ruby"}>{unanswered ? "Unanswered" : "Incorrect"}</Badge>
        <Badge tone="ink">{QUESTION_TYPE_LABELS[review.type]}</Badge>
      </header>

      <h3 className="mt-4 break-words font-display text-lg font-bold leading-snug sm:text-xl">{review.prompt}</h3>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Row label="Your answer" tone="ruby">
          {review.selectedAnswer ?? <span className="italic text-ink-500">You did not answer this question</span>}
        </Row>
        <Row label="Correct answer" tone="gem">
          {review.correctAnswer}
        </Row>
      </div>

      {review.pairs && (
        <ul className="mt-4 divide-y divide-ink-900/5 rounded-xl border border-ink-900/8 text-sm">
          {review.pairs.map((pair) => (
            <li key={pair.word} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <span className="font-bold capitalize">{pair.word}</span>
              <span className="bn flex flex-wrap items-center gap-2">
                {!pair.isCorrect && (
                  <span className="text-ruby-500 line-through">{pair.selected ?? "—"}</span>
                )}
                <span className="font-semibold text-gem-700">{pair.correct}</span>
                <span aria-label={pair.isCorrect ? "correct" : "incorrect"}>{pair.isCorrect ? "✅" : "❌"}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-3 text-sm leading-relaxed">
        {review.whyWrong && (
          <p>
            <b className="text-ruby-700">Why your answer is not right: </b>
            {review.whyWrong}
          </p>
        )}
        <p>
          <b className="text-gem-700">Why the correct answer is right: </b>
          {review.whyCorrect}
        </p>
      </div>

      {ai && (
        <div className="mt-4 rounded-xl bg-ore-100 p-4 text-sm ring-1 ring-ore-300">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ore-600">✨ AI tutor</p>
          <p className="mt-1.5 text-ink-900">{ai.explanation}</p>
          {ai.memoryTip && (
            <p className="mt-2">
              <b>Memory tip: </b>
              {ai.memoryTip}
            </p>
          )}
          {ai.example && (
            <p className="mt-2 italic text-ink-700">“{ai.example}”</p>
          )}
        </div>
      )}
    </article>
  );
}

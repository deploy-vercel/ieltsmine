"use client";

import { ChoiceInput, FillBlankInput, MatchInput } from "@/components/test/question-inputs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/section";
import { QUESTION_TYPE_LABELS } from "@/lib/question-labels";
import type { AnswerValue, PublicQuestion } from "@/types/test";

export function QuestionPanel({
  question,
  value,
  onAnswer,
  isFirst,
  isLast,
  onPrevious,
  onNext,
  onReview,
}: {
  question: PublicQuestion;
  value: AnswerValue | undefined;
  onAnswer: (value: AnswerValue) => void;
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onReview: () => void;
}) {
  return (
    <section
      key={question.id}
      className="animate-pop min-w-0 rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:p-8"
    >
      <Badge tone="ore">{QUESTION_TYPE_LABELS[question.type]}</Badge>
      <h1 className="mt-4 break-words font-display text-xl font-bold leading-snug min-[400px]:text-2xl sm:text-3xl">{question.prompt}</h1>
      {question.type === "sentence" && question.hint && (
        <details className="mt-3 rounded-xl bg-gem-50 px-4 py-3 text-sm ring-1 ring-gem-200">
          <summary className="-my-3 cursor-pointer py-3 font-semibold text-gem-700">Show Bangla hint</summary>
          <p className="bn mt-2 text-base leading-relaxed text-ink-900">{question.hint}</p>
        </details>
      )}
      <div className="mt-6">
        {question.type === "fill_blank" ? (
          <FillBlankInput question={question} value={value} onChange={onAnswer} />
        ) : question.type === "match" ? (
          <MatchInput question={question} value={value} onChange={onAnswer} />
        ) : (
          <ChoiceInput question={question} value={value} onChange={onAnswer} />
        )}
      </div>
      <div className="mt-6 grid grid-cols-2 items-center gap-3 sm:mt-8 sm:flex sm:justify-between">
        <Button variant="outline" disabled={isFirst} onClick={onPrevious}>
          ← Previous
        </Button>
        {isLast ? (
          <Button variant="gold" onClick={onReview}>
            Review &amp; submit
          </Button>
        ) : (
          <Button variant="dark" onClick={onNext}>
            Next →
          </Button>
        )}
      </div>
    </section>
  );
}

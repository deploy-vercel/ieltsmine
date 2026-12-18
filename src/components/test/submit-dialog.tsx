import { Button } from "@/components/ui/button";

export function SubmitDialog({
  submitting,
  answered,
  total,
  onCancel,
  onConfirm,
}: {
  submitting: boolean;
  answered: number;
  total: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-title"
    >
      <div className="animate-pop max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-lift sm:p-7">
        <h2 id="submit-title" className="font-display text-2xl font-bold">
          {submitting ? "Scoring your test…" : "Submit your test?"}
        </h2>
        {!submitting && (
          <>
            <p className="mt-3 text-ink-500">
              You answered <b className="text-ink-900">{answered}</b> of <b className="text-ink-900">{total}</b> questions.
              {answered < total && (
                <span className="font-semibold text-ruby-700"> {total - answered} unanswered will count as wrong.</span>
              )}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={onCancel}>
                Keep working
              </Button>
              <Button variant="gold" onClick={onConfirm}>
                Yes, submit
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

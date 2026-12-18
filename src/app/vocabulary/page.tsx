import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/section";
import { AddWordButton } from "@/components/vocabulary/add-word-button";
import { TakeTestButton } from "@/components/vocabulary/take-test-button";
import { VocabularyBrowser } from "@/components/vocabulary/vocabulary-browser";
import { getLetterCounts } from "@/server/vocabulary/repository";
import type { LetterCount } from "@/types/vocabulary";

export const metadata: Metadata = {
  title: "Vocabulary",
  description: "Browse IELTS vocabulary with Bengali meanings, synonyms and antonyms, then test yourself.",
};

export const dynamic = "force-dynamic";

async function loadLetters(): Promise<{ letters: LetterCount[]; failed: boolean }> {
  try {
    return { letters: await getLetterCounts(), failed: false };
  } catch (error) {
    console.error("[vocabulary] could not load letters:", error instanceof Error ? error.message : error);
    return { letters: [], failed: true };
  }
}

export default async function VocabularyPage() {
  const { letters, failed } = await loadLetters();
  const total = letters.reduce((sum, l) => sum + l.count, 0);

  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gem-500/25 blur-3xl" aria-hidden="true" />
        <Container className="relative flex flex-col gap-6 py-10 sm:gap-8 sm:py-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Vocabulary mine</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              Learn words. <span className="text-gem-300">Then prove it.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              {total > 0 ? `${total} IELTS words` : "IELTS words"} with Bengali meanings, synonyms and antonyms. Tap a card to
              reveal its details.
            </p>
          </div>
          <div className="animate-rise [animation-delay:120ms]">
            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <Suspense fallback={null}>
                <TakeTestButton />
              </Suspense>
              <AddWordButton />
            </div>
            <p className="mt-3 text-sm text-ink-400">Take a timed test, or add any new word and let AI fill in the details.</p>
          </div>
        </Container>
      </section>

      <Container className="py-8 sm:py-12">
        {failed && (
          <div role="alert" className="mb-6 rounded-2xl border border-ore-300 bg-ore-100 p-4 text-ink-900 sm:mb-8 sm:p-5">
            <p className="font-semibold">The vocabulary database is not reachable.</p>
            <p className="mt-1 text-sm">
              Add <code className="rounded bg-white px-1">DATABASE_URL</code> to <code className="rounded bg-white px-1">.env.local</code>, then run{" "}
              <code className="rounded bg-white px-1">npm run db:setup</code>.
            </p>
          </div>
        )}
        <VocabularyBrowser letterCounts={letters} />
      </Container>
    </>
  );
}

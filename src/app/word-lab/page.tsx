import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import { WordLabClient } from "@/components/word-lab/word-lab-client";

export const metadata: Metadata = {
  title: "Word Lab",
  description: "Type any word to get its Bangla meaning and 3 IELTS-standard example sentences with Bangla translations.",
};

export default function WordLabPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ore-400/20 blur-3xl" aria-hidden="true" />
        <Container className="relative py-10 sm:py-16">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Word lab</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              One word in. <span className="text-gem-300">Three IELTS sentences out.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              Learn a word in context: its Bangla meaning, three IELTS-standard sentences and their Bangla translations.
            </p>
          </div>
        </Container>
      </section>
      <Container className="py-6 sm:py-12">
        <WordLabClient />
      </Container>
    </>
  );
}

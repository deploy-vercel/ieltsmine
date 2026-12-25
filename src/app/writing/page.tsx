import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import { WritingTabs } from "@/components/writing/writing-tabs";

export const metadata: Metadata = {
  title: "Writing Coach",
  description: "Check your English writing, see every mistake, get Bangla translations and Band 8–9 versions, and practise Bangla-to-English translation.",
};

export default async function WritingPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const initialTab = tab === "translate" || tab === "notes" ? tab : "check";
  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-gem-500/25 blur-3xl" aria-hidden="true" />
        <Container className="relative py-10 sm:py-16">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Writing coach</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              Write it. Speak it. <span className="text-gem-300">Fix it.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              Find every mistake, see the correct sentence with its Bangla translation, and learn an advanced IELTS version.
            </p>
          </div>
        </Container>
      </section>
      <Container className="max-w-4xl py-6 sm:py-12">
        <WritingTabs initialTab={initialTab} />
      </Container>
    </>
  );
}

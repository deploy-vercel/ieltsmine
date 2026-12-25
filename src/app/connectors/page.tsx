import type { Metadata } from "next";
import { ConnectorsClient } from "@/components/connectors/connectors-client";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Connectors",
  description:
    "Learn 200 essential IELTS connectors with Bangla meanings, then test yourself and get AI feedback on your own sentences.",
};

export default async function ConnectorsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ore-400/20 blur-3xl" aria-hidden="true" />
        <Container className="relative py-10 sm:py-16">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Connectors</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              200 essential connectors. <span className="text-gem-300">Learn, test, fix.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              Cohesive devices lift your Coherence &amp; Cohesion score. Learn each connector with its Bangla meaning, take the test,
              write your own sentence and see exactly where you went wrong.
            </p>
          </div>
        </Container>
      </section>
      <Container className="py-6 sm:py-12">
        <ConnectorsClient initialTab={tab === "test" ? "test" : "learn"} />
      </Container>
    </>
  );
}

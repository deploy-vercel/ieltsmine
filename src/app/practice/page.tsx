import type { Metadata } from "next";
import Link from "next/link";
import { COACHING, TESTS } from "@/components/practice/practice-data";
import { TestCard } from "@/components/practice/test-card";
import { Container, SectionHeading } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Start Practice",
  description:
    "Choose your IELTS practice: timed vocabulary tests, expressions & idioms, connectors, translation tests, plus writing and speaking coaching.",
};

export default function PracticePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gem-500/25 blur-3xl" aria-hidden="true" />
        <Container className="relative py-10 sm:py-16">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Start practice</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              Pick a test. <span className="text-gem-300">Prove what you know.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              Every practice test on IELTSMINE in one place. Choose the skill you want to sharpen and start in seconds.
            </p>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-16">
        <SectionHeading eyebrow="Tests" title="Choose your test" description="Four test types, each with instant feedback on your mistakes." />
        <div className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:grid-cols-2">
          {TESTS.map((test, index) => (
            <TestCard key={test.id} test={test} index={index} />
          ))}
        </div>

        <div className="mt-14 sm:mt-20">
          <SectionHeading eyebrow="More practice" title="Coaching sessions" description="Not scored tests, but guided practice with AI feedback." />
          <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5">
            {COACHING.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-4 rounded-2xl border border-ink-900/8 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-paper text-2xl ring-1 ring-ink-900/5" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-sm text-ink-500">{item.text}</span>
                  <span className="mt-2 block text-sm font-semibold text-gem-700 group-hover:underline">{item.cta} →</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}

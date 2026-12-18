import type { Metadata } from "next";
import { SpeakingTabs } from "@/components/speaking/speaking-tabs";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Speaking Buddy",
  description:
    "Talk with an AI English buddy about anything. Get instant corrections, advanced IELTS phrasing, pronunciation help and a full progress report.",
};

export default function SpeakingPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-ruby-500/25 blur-3xl" aria-hidden="true" />
        <Container className="relative py-10 sm:py-16">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Speaking buddy</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              Talk freely. <span className="text-gem-300">Speak better.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              Chat with Buddy about anything. Every mistake is fixed on the spot, you hear a stronger IELTS way to say it, and you get a full report when
              you finish.
            </p>
          </div>
        </Container>
      </section>
      <Container className="max-w-4xl py-6 sm:py-12">
        <SpeakingTabs />
      </Container>
    </>
  );
}

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

export function FinalCta() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-5 py-10 text-center text-white shadow-lift sm:px-12 sm:py-16">
          <div className="dot-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gem-500/30 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-[1.75rem] font-bold leading-tight sm:text-4xl">
              Your next band score starts with <span className="text-ore-400">one session.</span>
            </h2>
            <p className="mt-4 text-base text-ink-200 sm:text-lg">
              Pick a word, a test or a coach and begin. No account, no setup, just focused IELTS practice.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <ButtonLink href="/practice" variant="gold" size="lg">
                Start practising free
              </ButtonLink>
              <ButtonLink href="/word-lab" variant="primary" size="lg">
                Try Word Lab
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

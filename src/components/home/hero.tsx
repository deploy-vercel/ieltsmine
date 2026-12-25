import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

export function Hero({ wordCount }: { wordCount: number | null }) {
  return (
    <section className="relative overflow-hidden bg-ink-900 text-white">
      <div className="dot-grid absolute inset-0" aria-hidden="true" />
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gem-500/30 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-ore-400/15 blur-3xl" aria-hidden="true" />

      <Container className="relative grid items-center gap-10 py-12 sm:gap-12 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gem-200 ring-1 ring-white/15">
            <span className="h-2 w-2 shrink-0 rounded-full bg-ore-400" />
            Built for Bangladeshi IELTS students
          </span>
          <h1 className="mt-5 font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:mt-6 sm:text-5xl sm:leading-[1.05] lg:text-6xl">
            Learn in Bangla. <span className="text-gem-300">Practise with AI.</span>{" "}
            <span className="relative text-ore-400">Score higher.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-200 sm:mt-6 sm:text-lg">
            Everything you need for IELTS in one place: vocabulary, idioms and connectors with Bangla meanings, plus AI coaches
            that fix your writing, speaking and translation, and show you exactly why each mistake happened.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:mt-9 sm:flex-row">
            <ButtonLink href="/practice" variant="gold" size="lg">
              Start practising free
            </ButtonLink>
            <ButtonLink href="/vocabulary" variant="primary" size="lg">
              Explore vocabulary
            </ButtonLink>
          </div>
          <p className="mt-4 text-sm text-ink-400">No sign-up needed. Open any tool and start in seconds.</p>
          <dl className="mt-8 grid max-w-lg grid-cols-2 gap-x-4 gap-y-5 border-t border-white/10 pt-6 sm:mt-10 sm:grid-cols-4 sm:gap-6">
            <div className="min-w-0">
              <dt className="text-xs text-ink-400">Vocabulary words</dt>
              <dd className="font-display text-xl font-bold sm:text-2xl">{wordCount ? `${wordCount}+` : "—"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-ink-400">Connectors</dt>
              <dd className="font-display text-xl font-bold sm:text-2xl">200</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-ink-400">Expressions &amp; idioms</dt>
              <dd className="font-display text-xl font-bold sm:text-2xl">170</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-ink-400">AI coaches</dt>
              <dd className="font-display text-xl font-bold sm:text-2xl">3</dd>
            </div>
          </dl>
        </div>

        <HeroCard />
      </Container>
    </section>
  );
}

function HeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-rise [animation-delay:150ms]" aria-hidden="true">
      <div className="animate-float rounded-3xl bg-paper p-5 text-ink-900 shadow-lift sm:p-6">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-gem-50 px-3 py-1 text-xs font-bold text-gem-700">Word of the mine</span>
          <span className="text-xs font-semibold text-ink-400">A</span>
        </div>
        <p className="mt-5 font-display text-3xl font-bold sm:text-4xl">ambivalent</p>
        <p className="bn mt-1 text-xl font-semibold text-gem-600">দ্বিধাগ্রস্ত</p>
        <div className="mt-5 space-y-3 text-sm">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gem-600">Synonyms</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {["Undecided", "uncertain", "hesitant"].map((w) => (
                <span key={w} className="rounded-md bg-gem-50 px-2 py-1 font-medium text-gem-700">
                  {w}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-ruby-500">Antonyms</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {["Decided", "certain", "resolute"].map((w) => (
                <span key={w} className="rounded-md bg-ruby-50 px-2 py-1 font-medium text-ruby-700">
                  {w}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-1 rotate-[-6deg] sm:-left-4 rounded-2xl bg-ore-400 px-4 py-2 text-sm font-bold text-ink-950 shadow-card">
        ✓ Correct!
      </div>
    </div>
  );
}

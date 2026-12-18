import { ProgressPanel } from "@/components/home/progress-panel";
import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";

const STEPS = [
  { n: "1", title: "Study", text: "Browse word cards with Bengali meanings, synonyms and antonyms." },
  { n: "2", title: "Test", text: "Set your own question count and time, then answer under a countdown." },
  { n: "3", title: "Understand", text: "Review every mistake with simple reasons and memory tips." },
  { n: "4", title: "Improve", text: "Watch your accuracy rise with each new test." },
];

export function ProgressSection() {
  return (
    <section id="progress" className="relative scroll-mt-20 overflow-hidden bg-ink-900 py-14 text-white sm:py-24">
      <div className="dot-grid absolute inset-0" aria-hidden="true" />
      <Container className="relative grid items-center gap-10 sm:gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            light
            eyebrow="Learning progress"
            title="See yourself getting sharper"
            description="Every test you finish is saved on your device so you can watch your accuracy grow over time."
          />
          <ol className="mt-8 space-y-5 sm:mt-10">
            {STEPS.map((step) => (
              <li key={step.n} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ore-400 font-display text-lg font-bold text-ink-950">
                  {step.n}
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm text-ink-200">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 sm:mt-10">
            <ButtonLink href="/vocabulary?test=1" variant="gold" size="lg" className="w-full sm:w-auto">
              Take your first test
            </ButtonLink>
          </div>
        </div>
        <ProgressPanel />
      </Container>
    </section>
  );
}

import { ProgressPanel } from "@/components/home/progress-panel";
import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";

const STEPS = [
  { n: "1", title: "Learn", text: "Study words, idioms and connectors with clear Bangla meanings and examples." },
  { n: "2", title: "Practise", text: "Take timed tests, write your own sentences, translate and speak with the AI coaches." },
  { n: "3", title: "Understand", text: "See each mistake, the corrected version and a simple reason why." },
  { n: "4", title: "Improve", text: "Repeat with fresh randomized questions and watch your accuracy rise." },
];

export function ProgressSection() {
  return (
    <section id="how-it-works" className="relative scroll-mt-20 overflow-hidden bg-ink-900 py-14 text-white sm:py-24">
      <div className="dot-grid absolute inset-0" aria-hidden="true" />
      <Container className="relative grid items-center gap-10 sm:gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            light
            eyebrow="How it works"
            title="A simple loop that builds your band score"
            description="Learn, practise, understand, repeat. Your vocabulary test results are saved privately on your device, so you can watch your accuracy grow."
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
            <ButtonLink href="/practice" variant="gold" size="lg" className="w-full sm:w-auto">
              Take your first test
            </ButtonLink>
          </div>
        </div>
        <ProgressPanel />
      </Container>
    </section>
  );
}

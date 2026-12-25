import Link from "next/link";
import { TESTS } from "@/components/practice/practice-data";
import { Badge, Container, SectionHeading } from "@/components/ui/section";

/** Reads from the same data as /practice so the homepage can never drift out of sync with the real tests. */
export function PracticeTests() {
  return (
    <section id="practice" className="scroll-mt-20 bg-paper-2 py-14 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Practice tests"
          title="Test yourself. Understand every mistake."
          description="Four test types, each with instant feedback. Wrong answers are never just marked wrong: you see why, and how to fix them."
        />
        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5">
          {TESTS.map((test, index) => (
            <Link
              key={test.id}
              href={test.href}
              className="group animate-rise flex h-full flex-col overflow-hidden rounded-2xl border border-ink-900/8 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper text-2xl ring-1 ring-ink-900/5" aria-hidden="true">
                  {test.icon}
                </span>
                <h3 className="font-display text-xl font-semibold">{test.title}</h3>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-500">{test.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {test.facts.map((fact) => (
                  <Badge key={fact} tone="gem">
                    {fact}
                  </Badge>
                ))}
              </div>
              <span className="mt-4 text-sm font-semibold text-gem-700 group-hover:underline">{test.cta} →</span>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink-500">
          Not sure where to begin?{" "}
          <Link href="/practice" className="font-semibold text-gem-700 underline underline-offset-4">
            See all practice options
          </Link>{" "}
          or start by{" "}
          <Link href="/vocabulary" className="font-semibold text-gem-700 underline underline-offset-4">
            building your vocabulary
          </Link>
          . It helps in every IELTS module.
        </p>
      </Container>
    </section>
  );
}

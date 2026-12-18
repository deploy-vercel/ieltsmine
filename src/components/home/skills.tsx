import Link from "next/link";
import { Badge, Container, SectionHeading } from "@/components/ui/section";
import { cn } from "@/lib/cn";

interface Skill {
  name: string;
  icon: string;
  blurb: string;
  accent: string;
  href?: string;
}

const SKILLS: Skill[] = [
  {
    name: "Listening",
    icon: "🎧",
    blurb: "Train your ear for accents, numbers and note completion.",
    accent: "from-gem-400 to-gem-600",
  },
  {
    name: "Reading",
    icon: "📖",
    blurb: "Skim, scan and master True/False/Not Given with confidence.",
    accent: "from-ore-300 to-ore-500",
  },
  {
    name: "Writing",
    icon: "✍️",
    blurb: "Plan Task 1 and Task 2 essays with stronger vocabulary.",
    accent: "from-ink-500 to-ink-800",
  },
  {
    name: "Speaking",
    icon: "🎤",
    blurb: "Speak fluently with natural words and clear structure.",
    accent: "from-ruby-500 to-ruby-700",
    href: "/speaking",
  },
];

export function Skills() {
  return (
    <section id="skills" className="scroll-mt-20 bg-paper-2 py-14 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="IELTS preparation"
          title="Four skills. One clear path."
          description="Vocabulary powers all four modules. Start there today – the other skill labs are being mined next."
        />
        <div className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:mt-12 sm:gap-5 lg:grid-cols-4">
          {SKILLS.map((skill) => {
            const body = (
              <>
                <div className={cn("h-1.5 w-full bg-gradient-to-r", skill.accent)} />
                <div className="p-5 sm:p-6">
                  <span className="text-3xl sm:text-4xl">{skill.icon}</span>
                  <h3 className="mt-3 font-display text-xl font-semibold sm:mt-4 sm:text-2xl">{skill.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{skill.blurb}</p>
                  <div className="mt-5">
                    <Badge tone={skill.href ? "gem" : "ore"}>{skill.href ? "Practise now" : "Coming soon"}</Badge>
                  </div>
                </div>
              </>
            );
            const classes =
              "block overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift";
            return skill.href ? (
              <Link key={skill.name} href={skill.href} className={classes}>
                {body}
              </Link>
            ) : (
              <article key={skill.name} className={classes}>
                {body}
              </article>
            );
          })}
        </div>
        <p className="mt-8 text-sm text-ink-500">
          Want to start now? <Link href="/vocabulary" className="font-semibold text-gem-700 underline underline-offset-4">Build your IELTS vocabulary</Link> –
          it helps in every module.
        </p>
      </Container>
    </section>
  );
}

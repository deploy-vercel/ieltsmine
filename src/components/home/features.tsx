import Link from "next/link";
import { Badge, Container, SectionHeading } from "@/components/ui/section";

interface Tool {
  icon: string;
  title: string;
  text: string;
  href: string;
  cta: string;
}

const LEARN_TOOLS: Tool[] = [
  {
    icon: "📚",
    title: "Vocabulary",
    text: "Search and browse IELTS words A–Z with Bangla meanings, synonyms and antonyms. Add any new word and let AI fill in the details.",
    href: "/vocabulary",
    cta: "Browse words",
  },
  {
    icon: "🧪",
    title: "Word Lab",
    text: "Type any word and get its Bangla meaning plus 3 IELTS-standard example sentences, each with a Bangla translation.",
    href: "/word-lab",
    cta: "Try a word",
  },
  {
    icon: "💬",
    title: "Expressions & Idioms",
    text: "70 expressions and 100 idioms that sound natural to examiners, with Bangla meanings and examples.",
    href: "/expressions",
    cta: "Learn phrases",
  },
  {
    icon: "🔗",
    title: "Connectors",
    text: "200 cohesive devices grouped by purpose to lift your Coherence & Cohesion score in Writing and Speaking.",
    href: "/connectors",
    cta: "Learn connectors",
  },
];

const COACH_TOOLS: Tool[] = [
  {
    icon: "🌐",
    title: "Translation Studio",
    text: "Write in Bangla and see it in Beginner, Medium and Advanced IELTS English. Listen to every sentence and save it for practice.",
    href: "/translation",
    cta: "Translate now",
  },
  {
    icon: "✍️",
    title: "Writing Coach",
    text: "Paste your writing and see every mistake, the corrected sentence with its Bangla translation, and a Band 8–9 rewrite.",
    href: "/writing",
    cta: "Check my writing",
  },
  {
    icon: "🎤",
    title: "Speaking Buddy",
    text: "Talk about anything by voice or text. Mistakes are fixed on the spot, and you get a full report when you finish.",
    href: "/speaking",
    cta: "Start speaking",
  },
];

function ToolCard({ tool, index }: { tool: Tool; index: number }) {
  return (
    <Link
      href={tool.href}
      className="group animate-rise flex h-full flex-col rounded-2xl border border-ink-900/8 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-gem-50 text-2xl ring-1 ring-gem-200" aria-hidden="true">
        {tool.icon}
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">{tool.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-500">{tool.text}</p>
      <span className="mt-4 text-sm font-semibold text-gem-700 group-hover:underline">{tool.cta} →</span>
    </Link>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-14 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Why IELTSMINE"
          title="One platform. Every part of your IELTS preparation."
          description="Stop juggling apps and notebooks. Learn the language IELTS rewards, then practise it with AI feedback in the language you think in."
        />

        <div className="mt-8 flex items-center gap-3 sm:mt-12">
          <Badge tone="gem">Learn</Badge>
          <p className="text-sm text-ink-500">Build the vocabulary and phrases examiners reward.</p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {LEARN_TOOLS.map((tool, index) => (
            <ToolCard key={tool.href} tool={tool} index={index} />
          ))}
        </div>

        <div className="mt-10 flex items-center gap-3 sm:mt-12">
          <Badge tone="ore">AI Coach</Badge>
          <p className="text-sm text-ink-500">Use what you learned and get instant, specific feedback.</p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {COACH_TOOLS.map((tool, index) => (
            <ToolCard key={tool.href} tool={tool} index={index} />
          ))}
        </div>
      </Container>
    </section>
  );
}


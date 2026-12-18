import { Container, SectionHeading } from "@/components/ui/section";

const FEATURES = [
  {
    icon: "📚",
    title: "Bengali-first vocabulary",
    text: "Every word comes with its Bengali meaning, synonyms and antonyms – clear cards you can search and browse A–Z.",
  },
  {
    icon: "🎲",
    title: "Randomized smart tests",
    text: "Choose how many questions and how many minutes. Questions and options are shuffled every single time.",
  },
  {
    icon: "🧩",
    title: "Five question types",
    text: "Meaning, synonym, antonym, fill-in-the-blank and matching – the way real learning sticks.",
  },
  {
    icon: "🔍",
    title: "Mistake-by-mistake feedback",
    text: "See what you chose, the right answer, and simple reasons why one is wrong and the other is right.",
  },
  {
    icon: "⏱️",
    title: "Real exam pressure",
    text: "A countdown timer, question navigator and progress bar prepare you for test-day focus.",
  },
  {
    icon: "🤖",
    title: "AI coaching, honest scoring",
    text: "Scores come from trusted database answers. AI only adds friendly tips and memory tricks on top.",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-14 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Why IELTSMINE"
          title="Everything you need to learn, practise and improve"
          description="A focused learning loop: study the words, test yourself, understand your mistakes, repeat."
        />
        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <article
              key={feature.title}
              className="animate-rise rounded-2xl border border-ink-900/8 bg-white p-5 shadow-card transition-all sm:p-6 duration-300 hover:-translate-y-1 hover:shadow-lift"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-gem-50 text-2xl ring-1 ring-gem-200">
                {feature.icon}
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{feature.text}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

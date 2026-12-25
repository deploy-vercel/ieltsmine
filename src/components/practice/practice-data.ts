export interface Variant {
  label: string;
  href: string;
}

export interface TestOption {
  id: string;
  icon: string;
  title: string;
  blurb: string;
  facts: string[];
  tags: string[];
  href: string;
  cta: string;
  variants?: Variant[];
}

export interface CoachOption {
  icon: string;
  title: string;
  text: string;
  href: string;
  cta: string;
}

export const TESTS: TestOption[] = [
  {
    id: "vocabulary",
    icon: "📚",
    title: "Vocabulary Test",
    blurb: "A timed, randomized test built from the full IELTS vocabulary library, with a detailed review of every mistake.",
    facts: ["5–50 questions", "1–120 minutes", "AI explanations"],
    tags: ["Meaning", "Synonym", "Antonym", "Sentence", "Fill in the blank", "Matching"],
    href: "/vocabulary?test=1",
    cta: "Set up test",
  },
  {
    id: "expressions",
    icon: "💬",
    title: "Expressions & Idioms Test",
    blurb: "Pick the correct Bangla meaning, then write your own sentence. AI shows your mistakes and the corrected version.",
    facts: ["5, 10 or 20 questions", "Meaning + own sentence", "AI feedback"],
    tags: ["Expressions", "Idioms"],
    href: "/expressions?tab=test",
    cta: "Take the test",
    variants: [
      { label: "Expressions only", href: "/expressions?tab=test&scope=expression" },
      { label: "Idioms only", href: "/expressions?tab=test&scope=idiom" },
    ],
  },
  {
    id: "connectors",
    icon: "🔗",
    title: "Connectors Test",
    blurb: "Master 200 cohesive devices to lift your Coherence & Cohesion score. Choose a category or practise them all.",
    facts: ["5, 10 or 20 questions", "Filter by category", "AI feedback"],
    tags: ["Meaning", "Your own sentence"],
    href: "/connectors?tab=test",
    cta: "Take the test",
  },
  {
    id: "translation",
    icon: "🔁",
    title: "Translation Test",
    blurb: "Translate Bangla sentences into English and get a score with corrections. Use new AI sentences or your saved ones.",
    facts: ["Easy, Medium, Hard", "9 topic options", "Scored by AI"],
    tags: ["Bangla → English", "Saved translations"],
    href: "/writing?tab=translate",
    cta: "Start translating",
  },
];

export const COACHING: CoachOption[] = [
  {
    icon: "✍️",
    title: "Writing check",
    text: "Paste your writing and see every mistake with Band 8–9 rewrites.",
    href: "/writing",
    cta: "Check my writing",
  },
  {
    icon: "🎤",
    title: "Speaking Buddy",
    text: "Talk freely with an AI buddy and get corrections plus a full report.",
    href: "/speaking",
    cta: "Start speaking",
  },
];

import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Container } from "@/components/ui/section";

const COLUMNS = [
  {
    title: "Learn",
    links: [
      { href: "/vocabulary", label: "Vocabulary" },
      { href: "/word-lab", label: "Word Lab" },
      { href: "/expressions", label: "Expressions & Idioms" },
      { href: "/connectors", label: "Connectors" },
      { href: "/translation", label: "Translation Studio" },
      { href: "/writing", label: "Writing Coach" },
      { href: "/speaking", label: "Speaking Buddy" },
    ],
  },
  {
    title: "Practise",
    links: [
      { href: "/practice", label: "All practice tests" },
      { href: "/vocabulary?test=1", label: "Vocabulary test" },
      { href: "/expressions?tab=test", label: "Expressions & idioms test" },
      { href: "/connectors?tab=test", label: "Connectors test" },
      { href: "/writing?tab=translate", label: "Translation test" },
      { href: "/#how-it-works", label: "How it works" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-ink-950 text-ink-200 sm:mt-24">
      <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <Container className="relative py-10 sm:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.5fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-400">
              Dig deep into IELTS. Learn words, idioms and connectors with Bangla meanings, practise with randomized tests and
              AI coaches, and understand every mistake.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">{column.title}</h3>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="inline-block py-2.5 text-sm text-ink-200 transition-colors hover:text-gem-300">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-ink-400 sm:mt-12 sm:flex-row sm:justify-between sm:gap-6">
          <p>© {new Date().getFullYear()} IELTSMINE. Made for IELTS students.</p>
          <p>IELTS is a registered trademark of its owners. IELTSMINE is an independent study platform.</p>
        </div>
      </Container>
    </footer>
  );
}

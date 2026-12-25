import Link from "next/link";
import type { TestOption } from "@/components/practice/practice-data";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/section";

export function TestCard({ test, index }: { test: TestOption; index: number }) {
  return (
    <article
      className="animate-rise flex flex-col rounded-3xl border border-ink-900/8 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gem-50 text-3xl ring-1 ring-gem-200" aria-hidden="true">
          {test.icon}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-xl font-bold sm:text-2xl">{test.title}</h3>
          <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-ink-500">
            {test.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-ore-400" aria-hidden="true" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-500">{test.blurb}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {test.tags.map((tag) => (
          <Badge key={tag} tone="ink">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="mt-auto pt-6">
        <ButtonLink href={test.href} variant="primary" size="md" className="w-full sm:w-auto">
          {test.cta} <span aria-hidden="true">→</span>
        </ButtonLink>
        {test.variants && (
          <p className="mt-3 text-sm text-ink-500">
            Or practise:{" "}
            {test.variants.map((variant, i) => (
              <span key={variant.href}>
                {i > 0 && " · "}
                <Link href={variant.href} className="font-semibold text-gem-700 underline underline-offset-4">
                  {variant.label}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

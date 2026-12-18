import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className={cn("text-xs font-bold uppercase tracking-[0.2em]", light ? "text-ore-400" : "text-gem-600")}>
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-3 font-display text-[1.75rem] font-bold leading-tight tracking-tight sm:text-4xl",
          light ? "text-white" : "text-ink-900",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("mt-3 text-base leading-relaxed sm:mt-4 sm:text-lg", light ? "text-ink-200" : "text-ink-500")}>
          {description}
        </p>
      )}
    </div>
  );
}

export function Badge({ children, tone = "gem" }: { children: ReactNode; tone?: "gem" | "ore" | "ruby" | "ink" }) {
  const tones = {
    gem: "bg-gem-50 text-gem-700 ring-gem-200",
    ore: "bg-ore-100 text-ore-600 ring-ore-300",
    ruby: "bg-ruby-50 text-ruby-700 ring-ruby-200",
    ink: "bg-ink-100 text-ink-700 ring-ink-200",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", tones[tone])}>
      {children}
    </span>
  );
}

import Link from "next/link";
import { cn } from "@/lib/cn";

export function GemMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} aria-hidden="true">
      <defs>
        <linearGradient id="gemA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#55d3bf" />
          <stop offset="1" stopColor="#0b7c71" />
        </linearGradient>
      </defs>
      <polygon points="20,3 37,15 31,37 9,37 3,15" fill="url(#gemA)" />
      <polygon points="20,3 37,15 20,19 3,15" fill="#93e8d8" opacity="0.75" />
      <polygon points="20,19 31,37 9,37" fill="#07131f" opacity="0.22" />
      <polygon points="20,19 37,15 31,37" fill="#f3bd3a" opacity="0.9" />
    </svg>
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="IELTSMINE home">
      <GemMark className="transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110" />
      <span className={cn("font-display text-xl font-bold tracking-tight", light ? "text-white" : "text-ink-900")}>
        IELTS<span className="text-gem-500">MINE</span>
      </span>
    </Link>
  );
}

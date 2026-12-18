import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "gold" | "outline" | "ghost" | "dark";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-gem-500 text-white shadow-[0_6px_0_0_var(--color-gem-700)] hover:bg-gem-400 active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-gem-700)]",
  gold: "bg-ore-400 text-ink-950 shadow-[0_6px_0_0_var(--color-ore-600)] hover:bg-ore-300 active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-ore-600)]",
  dark: "bg-ink-900 text-white shadow-[0_6px_0_0_var(--color-ink-950)] hover:bg-ink-800 active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-ink-950)]",
  outline: "border-2 border-ink-900/15 bg-white text-ink-900 hover:border-gem-500 hover:text-gem-700",
  ghost: "text-ink-700 hover:bg-ink-900/5",
};

const SIZES: Record<Size, string> = {
  // min-h (not h) so long labels can wrap on narrow phones; ≥40px tap targets on touch screens.
  sm: "min-h-10 px-4 py-1.5 text-sm sm:min-h-9",
  md: "min-h-11 px-4 py-2 text-sm sm:px-5",
  lg: "min-h-12 px-5 py-2.5 text-base sm:min-h-14 sm:px-8",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string): string {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-xl text-center font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant,
  size,
  className,
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {children}
    </Link>
  );
}

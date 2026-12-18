"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Container } from "@/components/ui/section";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/word-lab", label: "Word Lab" },
  { href: "/translation", label: "Translation" },
  { href: "/writing", label: "Writing Coach" },
  { href: "/speaking", label: "Speaking" },
  { href: "/#skills", label: "Skills" },
  { href: "/#progress", label: "Progress" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/5 bg-paper/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                isActive(link.href) ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link href="/vocabulary" className={buttonClasses("gold", "sm")}>
            Start learning
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 grid h-11 w-11 place-items-center rounded-lg text-ink-900 hover:bg-ink-900/5 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </Container>

      {open && (
        <nav
          className="animate-pop max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-ink-900/5 bg-paper md:hidden"
          aria-label="Mobile"
        >
          <Container className="flex flex-col gap-1 py-3 pb-5">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-3 text-base font-semibold",
                  isActive(link.href) ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/vocabulary" onClick={() => setOpen(false)} className={buttonClasses("gold", "md", "mt-2")}>
              Start learning
            </Link>
          </Container>
        </nav>
      )}
    </header>
  );
}

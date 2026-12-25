"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { isRouteActive, NAV_GROUPS, PRACTICE_HREF } from "@/components/layout/nav-config";
import { NavDropdown } from "@/components/layout/nav-dropdown";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Container } from "@/components/ui/section";
import { cn } from "@/lib/cn";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const onPractice = isRouteActive(pathname, PRACTICE_HREF);

  return (
    <header className="sticky top-0 z-40 [@media(max-height:32rem)]:static border-b border-ink-900/5 bg-paper/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
              pathname === "/" ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
            )}
          >
            Home
          </Link>
          {NAV_GROUPS.map((group) => (
            <NavDropdown key={group.id} group={group} pathname={pathname} />
          ))}
        </nav>

        <div className="hidden md:block">
          <Link href={PRACTICE_HREF} aria-current={onPractice ? "page" : undefined} className={buttonClasses("gold", "sm")}>
            Start Practice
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
            <Link
              href="/"
              onClick={close}
              className={cn(
                "rounded-lg px-3 py-3 text-base font-semibold",
                pathname === "/" ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
              )}
            >
              Home
            </Link>
            {NAV_GROUPS.map((group) => (
              <div key={group.id} className="mt-2">
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-[0.2em] text-gem-600">{group.label}</p>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5",
                      isRouteActive(pathname, item.href) ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-900/5",
                    )}
                  >
                    <span className="text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="text-base font-semibold">{item.label}</span>
                  </Link>
                ))}
              </div>
            ))}
            <Link href={PRACTICE_HREF} onClick={close} className={buttonClasses("gold", "md", "mt-3")}>
              Start Practice
            </Link>
          </Container>
        </nav>
      )}
    </header>
  );
}


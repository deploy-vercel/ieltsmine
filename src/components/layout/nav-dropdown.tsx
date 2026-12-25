"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isRouteActive, type NavGroup } from "@/components/layout/nav-config";
import { cn } from "@/lib/cn";

export function NavDropdown({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = group.items.some((item) => isRouteActive(pathname, item.href));

  // Close on outside click or Escape (links close it via onClick).
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
          active ? "bg-ink-900 text-white" : open ? "bg-ink-900/5 text-ink-900" : "text-ink-700 hover:bg-ink-900/5",
        )}
      >
        {group.label}
        <svg
          viewBox="0 0 24 24"
          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="animate-pop absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-ink-900/8 bg-white p-2 shadow-lift">
          {group.items.map((item) => {
            const current = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                  current ? "bg-gem-50" : "hover:bg-ink-900/5",
                )}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-paper text-xl ring-1 ring-ink-900/5" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-ink-900">{item.label}</span>
                  <span className="block truncate text-xs text-ink-500">{item.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

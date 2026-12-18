"use client";

import { SpeakButton } from "@/components/ui/speak-button";
import { cn } from "@/lib/cn";
import type { StudioLevel, TranslationVersions } from "@/types/translation";

export const LEVEL_META: Array<{ level: StudioLevel; label: string; band: string; icon: string; tone: string; badge: string }> = [
  { level: "beginner", label: "Beginner", band: "Band 5", icon: "🌱", tone: "border-gem-200 bg-gem-50/60", badge: "bg-gem-100 text-gem-700" },
  { level: "medium", label: "Medium", band: "Band 6–6.5", icon: "🌿", tone: "border-ore-300 bg-ore-100/40", badge: "bg-ore-100 text-ore-600" },
  { level: "advanced", label: "Advanced", band: "Band 7.5+", icon: "🚀", tone: "border-ink-900/15 bg-ink-900/[0.03]", badge: "bg-ink-900 text-white" },
];

/** The three English versions of one Bangla text; every sentence has its own pronunciation button. */
export function VersionList({ versions, className }: { versions: TranslationVersions; className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      {LEVEL_META.map((meta) => (
        <section key={meta.level} className={cn("rounded-2xl border p-4 sm:p-5", meta.tone)} aria-label={`${meta.label} translation`}>
          <div className="flex items-start justify-between gap-3">
            <span className={cn("inline-flex flex-wrap items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold", meta.badge)}>
              <span aria-hidden="true">{meta.icon}</span>
              {meta.label} · {meta.band}
            </span>
            <SpeakButton text={versions[meta.level]} label={`Listen to the ${meta.label} translation`} />
          </div>
          <p className="mt-3 break-words text-base font-medium leading-relaxed text-ink-900 min-[400px]:text-lg sm:text-xl">{versions[meta.level]}</p>
        </section>
      ))}
    </div>
  );
}

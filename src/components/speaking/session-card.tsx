"use client";

import { useState } from "react";
import { FeedbackCard } from "@/components/speaking/feedback-card";
import { Button } from "@/components/ui/button";
import { Block, MistakeList } from "@/components/writing/parts";
import { cn } from "@/lib/cn";
import type { SavedSpeaking } from "@/types/speaking";

export function SessionCard({ item, onDelete }: { item: SavedSpeaking; onDelete: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const date = new Date(item.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const minutes = Math.max(1, Math.round(item.durationSeconds / 60));
  const { summary } = item;

  return (
    <article className="rounded-2xl border border-ink-900/8 bg-white shadow-card">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-start justify-between gap-3 rounded-2xl p-4 text-left sm:p-5">
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-400">
            <span className={cn("rounded-full px-2 py-0.5", item.mode === "ielts" ? "bg-ore-100 text-ore-600" : "bg-gem-50 text-gem-700")}>
              {item.mode === "ielts" ? "IELTS speaking" : "Friendly chat"}
            </span>
            {date} · {minutes} min · {item.turns} {item.turns === 1 ? "answer" : "answers"}
          </span>
          <span className="mt-2 block text-lg font-medium leading-snug">{item.topic || "Open conversation"}</span>
          <span className="mt-1 block text-sm text-ink-500">
            Band ~{summary.estimatedBand.toFixed(1)} · {summary.mistakes.length} {summary.mistakes.length === 1 ? "mistake" : "mistakes"} noted
          </span>
        </span>
        <span className={cn("mt-1 shrink-0 text-ink-400 transition-transform", open && "rotate-180")} aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-ink-900/5 p-4 sm:p-5">
          <Block title="How you did" tone="ink">
            <p>{summary.overall}</p>
            {summary.overallBn && <p className="bn mt-2 text-ink-500">{summary.overallBn}</p>}
          </Block>
          {summary.mistakes.length > 0 && (
            <Block title="Mistakes and the correct form" tone="ore">
              <MistakeList mistakes={summary.mistakes} />
            </Block>
          )}
          {summary.patterns.length > 0 && (
            <Block title="Patterns to work on" tone="ore">
              <ul className="space-y-3">
                {summary.patterns.map((p) => (
                  <li key={p.title}>
                    <b>{p.title}</b>
                    <span className="block text-sm text-ink-700">{p.howToImprove}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}
          {summary.nextSteps.length > 0 && (
            <Block title="Next steps" tone="gem">
              <ol className="list-decimal space-y-1 pl-5">
                {summary.nextSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              {summary.practiceTask && <p className="mt-3 text-sm font-semibold">Next practice: {summary.practiceTask}</p>}
            </Block>
          )}

          <Button variant="outline" size="sm" onClick={() => setShowChat((v) => !v)}>
            {showChat ? "Hide conversation" : "Show full conversation"}
          </Button>
          {showChat && (
            <ol className="space-y-3">
              {item.transcript.map((m) => (
                <li key={m.id} className={cn("max-w-[96%] break-words rounded-2xl px-3 py-2.5 sm:max-w-[90%] sm:px-4", m.role === "user" ? "ml-auto bg-gem-50" : "bg-ink-900/5")}>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-400">{m.role === "user" ? "You" : "Buddy"}</span>
                  {m.content}
                  {m.feedback && <FeedbackCard feedback={m.feedback} />}
                </li>
              ))}
            </ol>
          )}

          <Button variant="ghost" size="sm" onClick={() => onDelete(item.id)} className="text-ruby-700">
            Delete this session
          </Button>
        </div>
      )}
    </article>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { SpeakingLevel, SpeakingMode, SpeakingSetup } from "@/types/speaking";

const MODES: Array<{ id: SpeakingMode; icon: string; title: string; text: string }> = [
  { id: "chat", icon: "💬", title: "Friendly chat", text: "Talk about anything, like with a friend. Buddy fixes you gently as you go." },
  { id: "ielts", icon: "🎓", title: "IELTS speaking", text: "Part 1 questions, Part 2 cue card and Part 3 discussion with a coach." },
];

const LEVELS: Array<{ id: SpeakingLevel; label: string; hint: string }> = [
  { id: "beginner", label: "Beginner", hint: "Simple words, slow pace" },
  { id: "intermediate", label: "Intermediate", hint: "Natural everyday English" },
  { id: "advanced", label: "Advanced", hint: "Band 8–9 challenge" },
];

const IDEAS = ["My daily routine", "Technology", "Travel", "Food & cooking", "My hometown", "Work & study", "Health", "Movies & music"];

export function SpeakingSetupForm({ onStart, starting }: { onStart: (setup: SpeakingSetup) => void; starting: boolean }) {
  const [mode, setMode] = useState<SpeakingMode>("chat");
  const [level, setLevel] = useState<SpeakingLevel>("intermediate");
  const [topic, setTopic] = useState("");

  return (
    <section className="space-y-6 rounded-3xl border border-ink-900/8 bg-white p-4 shadow-card min-[400px]:p-5 sm:space-y-8 sm:p-8">
      <fieldset>
        <legend className="text-sm font-bold">What do you want to practise?</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {MODES.map((m) => (
            <label
              key={m.id}
              className={cn(
                "cursor-pointer rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gem-400",
                mode === m.id ? "border-gem-500 bg-gem-50" : "border-ink-900/10 hover:border-gem-300",
              )}
            >
              <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} className="sr-only" />
              <span className="text-2xl" aria-hidden="true">{m.icon}</span>
              <span className="mt-1 block font-display text-lg font-semibold">{m.title}</span>
              <span className="mt-1 block text-sm text-ink-500">{m.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold">Your level</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {LEVELS.map((l) => (
            <label
              key={l.id}
              className={cn(
                "cursor-pointer rounded-xl border-2 px-4 py-3 text-center transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gem-400",
                level === l.id ? "border-gem-500 bg-gem-50" : "border-ink-900/10 hover:border-gem-300",
              )}
            >
              <input type="radio" name="level" value={l.id} checked={level === l.id} onChange={() => setLevel(l.id)} className="sr-only" />
              <span className="block text-sm font-bold">{l.label}</span>
              <span className="block text-xs text-ink-500">{l.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="speaking-topic" className="block text-sm font-bold">
          Topic <span className="font-normal text-ink-400">(optional – leave empty to talk about anything)</span>
        </label>
        <input
          id="speaking-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value.slice(0, 100))}
          placeholder={mode === "ielts" ? "e.g. Part 2: describe a person who inspired you" : "e.g. my last holiday"}
          className="mt-2 h-12 w-full min-w-0 rounded-xl border-2 border-ink-900/10 bg-paper px-4 text-base outline-none focus:border-gem-500 focus:bg-white"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setTopic(idea)}
              className="min-h-9 rounded-full bg-ink-900/5 px-3.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-gem-50 hover:text-gem-700"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>

      <Button variant="primary" size="lg" disabled={starting} onClick={() => onStart({ mode, level, topic: topic.trim() })} className="w-full sm:w-auto">
        {starting ? "Starting…" : "🎤 Start talking"}
      </Button>
    </section>
  );
}

"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { speak, useCanSpeak } from "@/lib/speak";

interface SpeakButtonProps {
  text: string;
  /** Accessible label, e.g. "Hear how to say ambivalent". */
  label?: string;
  /** Slower speech for single words you want to hear clearly. */
  slow?: boolean;
  className?: string;
}

/** A small 🔊 button that pronounces `text`. Hidden when the browser has no speech support. */
export function SpeakButton({ text, label, slow = false, className }: SpeakButtonProps) {
  const supported = useCanSpeak();
  const [speaking, setSpeaking] = useState(false);
  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        speak(text, { rate: slow ? 0.75 : 0.9, onStart: () => setSpeaking(true), onEnd: () => setSpeaking(false) });
      }}
      aria-label={label ?? `Listen: ${text}`}
      title="Listen to pronunciation"
      className={cn(
        "grid h-10 w-10 shrink-0 touch-manipulation place-items-center rounded-full text-lg transition-colors",
        speaking ? "bg-gem-500 text-white" : "bg-ink-900/5 text-ink-700 hover:bg-gem-50 hover:text-gem-700",
        className,
      )}
    >
      <span className={cn(speaking && "animate-pulse")} aria-hidden="true">
        🔊
      </span>
    </button>
  );
}

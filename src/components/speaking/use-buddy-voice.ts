"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { canSpeak, speak, stopSpeaking } from "@/lib/speak";

export interface VoicePart {
  text: string;
  rate?: number;
}

/** Plays several pieces of text one after another with the browser voice. Starting a new one cancels the old one. */
export function useBuddyVoice() {
  const [speaking, setSpeaking] = useState(false);
  const token = useRef(0);

  const cancel = useCallback(() => {
    token.current += 1;
    stopSpeaking();
    setSpeaking(false);
  }, []);

  const say = useCallback((parts: VoicePart[], onDone?: () => void) => {
    const id = ++token.current;
    const queue = parts.filter((p) => p.text.trim());
    if (!canSpeak() || queue.length === 0) {
      setSpeaking(false);
      onDone?.();
      return;
    }
    setSpeaking(true);
    const next = (index: number) => {
      // A newer call (or cancel) owns the voice now: stay silent.
      if (id !== token.current) return;
      if (index >= queue.length) {
        setSpeaking(false);
        onDone?.();
        return;
      }
      speak(queue[index].text, { rate: queue[index].rate, onEnd: () => next(index + 1) });
    };
    next(0);
  }, []);

  useEffect(() => cancel, [cancel]);

  return { speaking, say, cancel };
}

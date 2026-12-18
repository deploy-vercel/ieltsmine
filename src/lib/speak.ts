"use client";

import { useSyncExternalStore } from "react";

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

/** True when the browser can read text aloud (server snapshot is false, so there is no hydration mismatch). */
export function useCanSpeak(): boolean {
  return useSyncExternalStore(
    () => () => {},
    canSpeak,
    () => false,
  );
}

interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

/** Stops any speech that is currently playing. */
export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

/** Reads English text aloud with the browser's built-in voice (British English if available). */
export function speak(text: string, options: SpeakOptions = {}): void {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = options.rate ?? 0.9;
  const voice = synth.getVoices().find((v) => v.lang === "en-GB") ?? synth.getVoices().find((v) => v.lang.startsWith("en"));
  if (voice) utterance.voice = voice;

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onEnd?.();
  synth.speak(utterance);
}

import { useSyncExternalStore } from "react";
import type { TestResult } from "@/types/test";

/** Lightweight on-device history (no accounts yet). Stored in localStorage, never sent anywhere. */
export interface ProgressEntry {
  sessionId: string;
  date: string;
  accuracy: number;
  correct: number;
  total: number;
  timeTakenSeconds: number;
}

const KEY = "ieltsmine:progress:v1";
const MAX_ENTRIES = 20;
const EMPTY: ProgressEntry[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedValue: ProgressEntry[] = EMPTY;

function read(): ProgressEntry[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    cachedValue = raw ? (JSON.parse(raw) as ProgressEntry[]) : EMPTY;
    return cachedValue;
  } catch {
    return EMPTY;
  }
}

export function saveProgress(result: TestResult): void {
  try {
    const existing = read().filter((e) => e.sessionId !== result.sessionId);
    const entry: ProgressEntry = {
      sessionId: result.sessionId,
      date: new Date().toISOString(),
      accuracy: result.accuracy,
      correct: result.correct,
      total: result.totalQuestions,
      timeTakenSeconds: result.timeTakenSeconds,
    };
    window.localStorage.setItem(KEY, JSON.stringify([entry, ...existing].slice(0, MAX_ENTRIES)));
    listeners.forEach((l) => l());
  } catch {
    /* storage unavailable (private mode) – progress is simply not saved */
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useProgress(): ProgressEntry[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

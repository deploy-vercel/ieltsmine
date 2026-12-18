"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

interface Alternative {
  transcript: string;
  confidence: number;
}
interface RecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: Alternative;
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone access was blocked. Allow the microphone in your browser and try again.",
  "service-not-allowed": "Microphone access was blocked. Allow the microphone in your browser and try again.",
  "no-speech": "I did not hear anything. Tap the microphone and speak again.",
  "audio-capture": "No microphone was found on this device.",
  network: "Speech recognition needs an internet connection.",
};

/** How long a pause means "I finished my answer". */
const SILENCE_MS = 2200;
const MAX_ALTERNATIVES = 3;

export interface Utterance {
  text: string;
  /** Average recognition confidence 0-1 (a rough hint about how clearly the words were pronounced). */
  confidence?: number;
  /** Other ways the recogniser heard the same speech. */
  alternatives: string[];
}

/**
 * One spoken answer at a time. Recognition keeps listening through short pauses and delivers the
 * whole answer (with confidence + alternative hearings) after a longer pause or when stopped.
 */
export function useVoiceInput(onUtterance: (utterance: Utterance) => void) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => getCtor() !== null,
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onUtteranceRef = useRef(onUtterance);
  const segments = useRef<Array<{ text: string; confidence: number; alternatives: string[] }>>([]);
  const discard = useRef(false);

  useEffect(() => {
    onUtteranceRef.current = onUtterance;
  });

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(
    () => () => {
      discard.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      recognitionRef.current?.abort();
    },
    [],
  );

  /** Stop listening and send what was heard. */
  const stop = useCallback(() => {
    clearTimer();
    recognitionRef.current?.stop();
  }, [clearTimer]);

  /** Stop listening and throw away what was heard. */
  const cancel = useCallback(() => {
    clearTimer();
    discard.current = true;
    recognitionRef.current?.abort();
  }, [clearTimer]);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    clearTimer();
    discard.current = true;
    recognitionRef.current?.abort();

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = MAX_ALTERNATIVES;
    segments.current = [];
    discard.current = false;

    recognition.onresult = (event) => {
      let pending = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          const alternatives: string[] = [];
          for (let a = 1; a < result.length; a++) alternatives.push(result[a].transcript.trim());
          segments.current.push({ text: result[0].transcript.trim(), confidence: result[0].confidence, alternatives });
        } else {
          pending += result[0].transcript;
        }
      }
      setInterim(pending);
      clearTimer();
      timerRef.current = setTimeout(() => recognition.stop(), SILENCE_MS);
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      setError(ERRORS[event.error] ?? "Speech recognition stopped unexpectedly. Please try again.");
    };
    recognition.onend = () => {
      clearTimer();
      setListening(false);
      setInterim("");
      if (recognitionRef.current === recognition) recognitionRef.current = null;
      if (discard.current) return;

      const heard = segments.current.filter((s) => s.text);
      segments.current = [];
      const text = heard.map((s) => s.text).join(" ").replace(/\s+/g, " ").trim();
      if (text.length < 2) return;

      const scored = heard.filter((s) => s.confidence > 0);
      const confidence = scored.length ? scored.reduce((sum, s) => sum + s.confidence, 0) / scored.length : undefined;
      const alternatives = heard
        .flatMap((s) => s.alternatives)
        .filter((alt) => alt && alt.toLowerCase() !== text.toLowerCase())
        .slice(0, 5)
        .map((alt) => alt.slice(0, 600));
      onUtteranceRef.current({ text, confidence, alternatives });
    };

    setError(null);
    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    } catch {
      setError("Could not start the microphone. Please try again.");
    }
  }, [clearTimer]);

  return { supported, listening, interim, error, start, stop, cancel };
}

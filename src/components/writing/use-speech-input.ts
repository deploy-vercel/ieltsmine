"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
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
  "no-speech": "We did not hear anything. Tap the microphone and speak again.",
  "audio-capture": "No microphone was found on this device.",
  network: "Speech recognition needs an internet connection.",
};

/**
 * Browser speech-to-text (Web Speech API). Finished phrases are passed to `onText`;
 * `interim` holds the words still being recognised so the student sees live feedback.
 */
export function useSpeechInput(onText: (text: string) => void) {
  // Browser capability, read without an effect (server snapshot is "not supported").
  const supported = useSyncExternalStore(
    () => () => {},
    () => getCtor() !== null,
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  });

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const stop = useCallback(() => recognitionRef.current?.stop(), []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    recognitionRef.current?.abort();

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = "";
      let pending = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else pending += result[0].transcript;
      }
      if (finalText.trim()) onTextRef.current(finalText.trim());
      setInterim(pending);
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      setError(ERRORS[event.error] ?? "Speech recognition stopped unexpectedly. Please try again.");
    };
    recognition.onend = () => {
      setListening(false);
      setInterim("");
    };

    setError(null);
    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    } catch {
      setError("Could not start the microphone. Please try again.");
    }
  }, []);

  return { supported, listening, interim, error, start, stop };
}

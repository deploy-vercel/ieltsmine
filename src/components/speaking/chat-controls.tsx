"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

interface ChatControlsProps {
  micSupported: boolean;
  listening: boolean;
  speaking: boolean;
  busy: boolean;
  onMic: () => void;
  onSend: (text: string) => void;
}

/** Big microphone button plus a text box for when you prefer to type. */
export function ChatControls({ micSupported, listening, speaking, busy, onMic, onSend }: ChatControlsProps) {
  const [text, setText] = useState("");

  function submit() {
    const value = text.trim();
    if (!value || busy) return;
    onSend(value);
    setText("");
  }

  return (
    <div className="space-y-3">
      {micSupported ? (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onMic}
            disabled={busy}
            aria-pressed={listening}
            aria-label={listening ? "Stop and send what I said" : "Start speaking"}
            className={cn(
              "grid h-20 w-20 place-items-center rounded-full text-3xl text-white shadow-lift transition-all disabled:opacity-50",
              listening ? "animate-pulse bg-ruby-500" : "bg-gem-500 hover:bg-gem-400",
            )}
          >
            <span aria-hidden="true">{listening ? "⏹" : "🎤"}</span>
          </button>
          <p className="px-2 text-center text-sm font-semibold text-ink-500" role="status">
            {busy
              ? "Buddy is thinking…"
              : listening
                ? "Listening – pause for a moment or tap to send"
                : speaking
                  ? "Buddy is talking – tap the mic to interrupt"
                  : "Tap the microphone and speak"}
          </p>
        </div>
      ) : (
        <p className="rounded-xl bg-ore-100 px-4 py-3 text-sm font-semibold">
          Voice input needs Chrome, Edge or Safari. You can still practise by typing below.
        </p>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor="speaking-typed" className="sr-only">
          Type your message
        </label>
        <input
          id="speaking-typed"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 1500))}
          disabled={busy}
          placeholder="…or type your answer here"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 rounded-xl border-2 border-ink-900/10 bg-paper px-3 text-base outline-none focus:border-gem-500 focus:bg-white disabled:opacity-60 sm:px-4"
        />
        <Button type="submit" variant="dark" disabled={busy || !text.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { FeedbackCard } from "@/components/speaking/feedback-card";
import { SpeakButton } from "@/components/ui/speak-button";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/types/speaking";

interface MessageListProps {
  messages: ChatMessage[];
  /** Words still being recognised while the student speaks. */
  interim: string;
  listening: boolean;
  thinking: boolean;
}

export function MessageList({ messages, interim, listening, thinking }: MessageListProps) {
  const endRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, interim, listening, thinking]);

  return (
    <ol className="space-y-4" aria-live="polite" aria-label="Conversation">
      {messages.map((m) =>
        m.role === "assistant" ? (
          <li key={m.id} className="flex max-w-[96%] items-start gap-2 sm:max-w-[92%]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900 text-base sm:h-9 sm:w-9 sm:text-lg" aria-hidden="true">
              🤖
            </span>
            <div className="min-w-0 break-words rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-base leading-relaxed shadow-card sm:px-4 sm:py-3 sm:text-lg">
              {m.content}
              <SpeakButton text={m.content} label="Hear Buddy say this again" className="ml-2 inline-grid h-8 w-8 align-middle text-sm" />
            </div>
          </li>
        ) : (
          <li key={m.id} className="ml-auto max-w-[94%] sm:max-w-[92%]">
            <div className="break-words rounded-2xl rounded-tr-sm bg-gem-500 px-3.5 py-2.5 text-base leading-relaxed text-white sm:px-4 sm:py-3 sm:text-lg">
              {m.content}
              <span className="sr-only">{m.spoken ? " (spoken)" : " (typed)"}</span>
              {m.spoken && <span aria-hidden="true"> 🎤</span>}
            </div>
            {m.feedback ? (
              <FeedbackCard feedback={m.feedback} />
            ) : (
              <p className="mt-1 text-right text-xs text-ink-400">Buddy is checking…</p>
            )}
          </li>
        ),
      )}

      {listening && (
        <li className="ml-auto max-w-[94%] break-words rounded-2xl rounded-tr-sm border-2 border-dashed border-gem-400 px-3.5 py-2.5 text-base italic text-gem-700 sm:max-w-[92%] sm:px-4 sm:py-3 sm:text-lg">
          {interim || "Listening… speak now"}
        </li>
      )}
      {thinking && (
        <li className="flex items-center gap-2 text-sm font-semibold text-ink-500" role="status">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-gem-500 border-t-transparent" />
          Buddy is thinking…
        </li>
      )}
      <li ref={endRef} aria-hidden="true" className={cn("h-px")} />
    </ol>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChatControls } from "@/components/speaking/chat-controls";
import { ConversationToolbar } from "@/components/speaking/conversation-toolbar";
import { MessageList } from "@/components/speaking/message-list";
import { useBuddyVoice, type VoicePart } from "@/components/speaking/use-buddy-voice";
import type { HeardInfo } from "@/components/speaking/use-speaking-session";
import { useVoiceInput, type Utterance } from "@/components/speaking/use-voice-input";
import { Button } from "@/components/ui/button";
import { useCanSpeak } from "@/lib/speak";
import type { ChatMessage, SpeakingSetup, SpeakingTurnResult } from "@/types/speaking";

interface ConversationProps {
  setup: SpeakingSetup;
  messages: ChatMessage[];
  busy: boolean;
  error: string | null;
  /** Resolves with the buddy's turn, or null when the request failed. */
  onSend: (text: string, heard?: HeardInfo) => Promise<SpeakingTurnResult | null>;
  onEnd: () => void;
  onRetryStart: () => void;
  /** The opening message, so Buddy greets out loud exactly once. */
  opening: SpeakingTurnResult | null;
}

/** What Buddy says out loud for one turn: the quick correction, then a slow practice word, then the reply. */
function partsFor(turn: SpeakingTurnResult): VoicePart[] {
  const parts: VoicePart[] = [];
  if (turn.spokenFeedback) parts.push({ text: turn.spokenFeedback, rate: 0.92 });
  const word = turn.feedback?.pronunciation.find((p) => p.repeat)?.word;
  if (word) parts.push({ text: word, rate: 0.6 });
  parts.push({ text: turn.reply, rate: 0.95 });
  return parts;
}

export function Conversation({ setup, messages, busy, error, onSend, onEnd, onRetryStart, opening }: ConversationProps) {
  const canSpeak = useCanSpeak();
  const [handsFree, setHandsFree] = useState(true);
  const [muted, setMuted] = useState(false);
  const handsFreeRef = useRef(true);
  const mutedRef = useRef(false);
  const listenRef = useRef<() => void>(() => {});
  const greeted = useRef<SpeakingTurnResult | null>(null);
  const buddy = useBuddyVoice();
  const { say, cancel: stopBuddy } = buddy;

  useEffect(() => {
    handsFreeRef.current = handsFree;
    mutedRef.current = muted;
  });

  /** Speak a turn, then listen again if hands-free is on. */
  const deliver = useCallback(
    (turn: SpeakingTurnResult) => {
      const afterwards = () => {
        if (handsFreeRef.current) listenRef.current();
      };
      if (mutedRef.current || !canSpeak) afterwards();
      else say(partsFor(turn), afterwards);
    },
    [say, canSpeak],
  );

  const handleSend = useCallback(
    async (text: string, heard?: HeardInfo) => {
      stopBuddy();
      const turn = await onSend(text, heard);
      if (turn) deliver(turn);
    },
    [onSend, deliver, stopBuddy],
  );

  const onUtterance = useCallback(
    (u: Utterance) => void handleSend(u.text, { confidence: u.confidence, alternatives: u.alternatives }),
    [handleSend],
  );
  const voice = useVoiceInput(onUtterance);
  const { start: startListening, stop: stopListening, cancel: cancelListening } = voice;

  useEffect(() => {
    listenRef.current = startListening;
  }, [startListening]);

  useEffect(() => {
    if (opening && greeted.current !== opening) {
      greeted.current = opening;
      deliver(opening);
    }
  }, [opening, deliver]);

  function onMic() {
    if (voice.listening) return stopListening();
    stopBuddy();
    startListening();
  }

  function onTyped(text: string) {
    cancelListening();
    void handleSend(text);
  }

  function end() {
    cancelListening();
    stopBuddy();
    onEnd();
  }

  function mute(value: boolean) {
    setMuted(value);
    if (value) stopBuddy();
  }

  return (
    <div className="space-y-4">
      <ConversationToolbar
        setup={setup}
        voiceSupported={voice.supported}
        canSpeak={canSpeak}
        handsFree={handsFree}
        muted={muted}
        onHandsFree={setHandsFree}
        onMuted={mute}
      />

      <section className="max-h-[52dvh] min-h-56 overflow-y-auto overscroll-contain rounded-3xl border border-ink-900/8 bg-paper-2 p-3 sm:max-h-[60dvh] sm:min-h-64 sm:p-6">
        <MessageList messages={messages} interim={voice.interim} listening={voice.listening} thinking={busy} />
      </section>

      {(error || voice.error) && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ruby-50 px-4 py-3 text-sm font-semibold text-ruby-700">
          <span>{error ?? voice.error}</span>
          {messages.length === 0 && (
            <Button variant="outline" size="sm" onClick={onRetryStart}>
              Try again
            </Button>
          )}
        </div>
      )}

      <ChatControls micSupported={voice.supported} listening={voice.listening} speaking={buddy.speaking} busy={busy} onMic={onMic} onSend={onTyped} />

      <div className="flex justify-center pt-2">
        <Button variant="outline" onClick={end} disabled={busy || !messages.some((m) => m.role === "user")} className="w-full sm:w-auto">
          ✔ End &amp; get summary
        </Button>
      </div>
    </div>
  );
}

import { z } from "zod";
import { ApiError } from "../errors";
import type { SpeakingTurnInput } from "../validation/schemas";
import { groqChatJson } from "./groq-client";
import { buildTurnSystem } from "./speaking-prompts";
import { flag, list, mistakeSchema, plain, str, toMistakes } from "./speaking-shared";
import { clean } from "./writing-coach";
import type { PronunciationNote, SpeakingFeedback, SpeakingTurnResult } from "@/types/speaking";

const turnSchema = z.object({
  reply: str,
  spoken_feedback: str,
  corrected: str,
  mistakes: list(mistakeSchema),
  advanced: str,
  upgrades: list(z.object({ phrase: str, meaning: str })),
  pronunciation: list(z.object({ word: str, issue: str, tip: str, say: str, repeat: flag })),
  praise: str,
});

const HISTORY_WINDOW = 40;

/** One conversation turn: the buddy's reply plus feedback on what the student just said. */
export async function speakingTurn(input: SpeakingTurnInput): Promise<SpeakingTurnResult> {
  const userText = input.userText;
  const voice = Boolean(input.heard);

  const conversation = input.history.slice(-HISTORY_WINDOW).map((m) => ({
    speaker: m.role === "user" ? "student" : "buddy",
    text: m.content.slice(0, 1500),
  }));

  const raw = await groqChatJson({
    system: buildTurnSystem(input),
    prompt: JSON.stringify({
      start: userText === undefined,
      earlier_messages_not_shown: Math.max(0, input.history.length - HISTORY_WINDOW),
      conversation_so_far: conversation,
      student_latest_message:
        userText === undefined
          ? null
          : {
              text: userText,
              input_method: voice ? "voice" : "typed",
              ...(voice
                ? {
                    recognition_confidence: input.heard?.confidence ?? null,
                    alternative_transcripts: input.heard?.alternatives ?? [],
                  }
                : {}),
            },
    }),
    temperature: 0.5,
    maxTokens: 3000,
    timeoutMs: 40_000,
  });

  const parsed = turnSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(502, "The AI answered in an unexpected format. Please try again.");
  const data = parsed.data;

  const reply = plain(data.reply, 700);
  if (!reply) throw new ApiError(502, "The AI did not reply. Please try again.");
  if (userText === undefined) return { reply, spokenFeedback: "", feedback: null };

  const mistakes = toMistakes(data.mistakes, userText, 10, voice);
  const pronunciation: PronunciationNote[] = voice
    ? data.pronunciation
        .map((p) => ({
          word: clean(p.word, 40),
          issue: clean(p.issue, 200),
          tip: plain(p.tip, 300),
          say: clean(p.say, 80),
          repeat: p.repeat,
        }))
        .filter((p) => /^[A-Za-z][A-Za-z' -]*$/.test(p.word))
        .slice(0, 3)
    : [];

  const feedback: SpeakingFeedback = {
    isCorrect: mistakes.length === 0,
    corrected: mistakes.length === 0 ? userText : clean(data.corrected, 1600) || userText,
    mistakes,
    advanced: plain(data.advanced, 800),
    upgrades: data.upgrades
      .map((u) => ({ phrase: clean(u.phrase, 120), meaning: clean(u.meaning, 200) }))
      .filter((u) => u.phrase)
      .slice(0, 5),
    pronunciation,
    praise: mistakes.length === 0 ? plain(data.praise, 200) : "",
  };

  const repeatWord = pronunciation.find((p) => p.repeat)?.word;
  let spokenFeedback = plain(data.spoken_feedback, 300);
  if (!spokenFeedback && mistakes.length > 0) {
    spokenFeedback = `Small fix: say ${mistakes[0].correct}, not ${mistakes[0].wrong}.`;
  }
  if (!spokenFeedback && repeatWord) spokenFeedback = `Let's practise one word. Say ${repeatWord} again, slowly.`;
  if (mistakes.length === 0 && !repeatWord) spokenFeedback = "";

  return { reply, spokenFeedback, feedback };
}

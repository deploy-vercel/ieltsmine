import { z } from "zod";
import { BENGALI, clean } from "./writing-coach";
import type { WritingMistake } from "@/types/writing";

/* Tolerant parsing helpers: models sometimes return null, or numbers as strings. */

export const str = z
  .string()
  .nullish()
  .transform((value) => value ?? "");

export const flag = z
  .boolean()
  .nullish()
  .transform((value) => value ?? false);

export const list = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((value) => value ?? []);

export const num = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((value) => {
    const n = typeof value === "string" ? Number.parseFloat(value) : value;
    return typeof n === "number" && Number.isFinite(n) ? n : null;
  });

export const mistakeSchema = z.object({ wrong: str, correct: str, type: str, explanation: str, explanation_bn: str });
export type RawMistake = z.output<typeof mistakeSchema>;

const lettersOnly = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Single-line plain text for speech: strips markdown characters the voice would read out. */
export const plain = (value: string, max: number) => clean(value.replace(/[*_#`~]/g, ""), max);

/**
 * Keeps only mistakes whose "wrong" text really is in the student's words (so we never invent errors).
 * For voice input, capital-letter / punctuation-only "mistakes" are dropped: speech recognition adds none.
 */
export function toMistakes(raw: RawMistake[], source: string, max: number, ignoreFormatting: boolean): WritingMistake[] {
  const haystack = source.toLowerCase();
  return raw
    .map((m) => {
      const explanationBn = clean(m.explanation_bn, 600);
      return {
        wrong: clean(m.wrong, 300),
        correct: clean(m.correct, 300),
        type: clean(m.type, 40) || "Grammar",
        explanation: clean(m.explanation, 500),
        explanationBn: BENGALI.test(explanationBn) ? explanationBn : "",
      };
    })
    .filter((m) => {
      if (!m.wrong || m.wrong === m.correct || !haystack.includes(m.wrong.toLowerCase())) return false;
      return !(ignoreFormatting && lettersOnly(m.wrong) === lettersOnly(m.correct));
    })
    .slice(0, max);
}

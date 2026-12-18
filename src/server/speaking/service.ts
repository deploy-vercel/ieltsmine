import { query } from "../db/client";
import type { SaveSpeakingInput } from "../validation/schemas";
import type { ChatMessage, SavedSpeaking, SpeakingLevel, SpeakingMode, SpeakingSummary } from "@/types/speaking";

interface SpeakingRow {
  id: number;
  mode: SpeakingMode;
  level: SpeakingLevel;
  topic: string;
  turns: number;
  duration_seconds: number;
  transcript: ChatMessage[] | string;
  summary: SpeakingSummary | string;
  created_at: string | Date;
}

const COLUMNS = "id, mode, level, topic, turns, duration_seconds, transcript, summary, created_at";

function parseJson<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function toSaved(row: SpeakingRow): SavedSpeaking {
  return {
    id: Number(row.id),
    mode: row.mode,
    level: row.level,
    topic: row.topic,
    turns: Number(row.turns),
    durationSeconds: Number(row.duration_seconds),
    transcript: parseJson(row.transcript) ?? [],
    summary: parseJson(row.summary),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

/** Keeps a finished conversation. Nothing is stored unless the student asks for it. */
export async function saveSpeaking(input: SaveSpeakingInput): Promise<SavedSpeaking> {
  const rows = await query<SpeakingRow>(
    `INSERT INTO speaking_sessions (mode, level, topic, turns, duration_seconds, transcript, summary)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb)
     RETURNING ${COLUMNS}`,
    [
      input.mode,
      input.level,
      input.topic,
      input.turns,
      input.durationSeconds,
      JSON.stringify(input.transcript),
      JSON.stringify(input.summary),
    ],
  );
  return toSaved(rows[0]);
}

export async function listSpeaking(): Promise<SavedSpeaking[]> {
  const rows = await query<SpeakingRow>(`SELECT ${COLUMNS} FROM speaking_sessions ORDER BY created_at DESC, id DESC LIMIT 50`);
  return rows.map(toSaved);
}

export async function deleteSpeaking(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>("DELETE FROM speaking_sessions WHERE id = $1 RETURNING id", [id]);
  return rows.length > 0;
}

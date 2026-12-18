import { speakingTurn } from "@/server/ai/speaking-coach";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { speakingTurnSchema } from "@/server/validation/schemas";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/**
 * POST /api/speaking/turn – body { mode, level, topic, history, userText?, heard? }.
 * Without userText it returns the buddy's opening line; otherwise the reply plus feedback on userText.
 */
export async function POST(request: Request) {
  try {
    rateLimit(request, "speaking-turn", 60, 60_000);
    const input = speakingTurnSchema.parse(await readJson(request));
    return ok(await speakingTurn(input));
  } catch (error) {
    return handleError(error);
  }
}

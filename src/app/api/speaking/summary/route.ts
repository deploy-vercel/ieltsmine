import { summariseSession } from "@/server/ai/speaking-summary";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { speakingSummarySchema } from "@/server/validation/schemas";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/speaking/summary – the AI report for a finished conversation. Nothing is stored. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "speaking-summary", 10, 60_000);
    const input = speakingSummarySchema.parse(await readJson(request));
    return ok({ summary: await summariseSession(input) });
  } catch (error) {
    return handleError(error);
  }
}

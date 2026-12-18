import { generateExplanations, isAiConfigured } from "@/server/ai/groq";
import { ApiError } from "@/server/errors";
import { handleError, ok } from "@/server/http";
import { getResult, getStoredAiExplanations, saveAiExplanations } from "@/server/tests/service";
import { sessionIdSchema } from "@/server/validation/schemas";
import type { AiExplanationsResponse } from "@/types/test";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * POST /api/tests/:id/explanations – optional AI coaching for missed questions.
 * Uses only the stored, already-graded result; AI output never changes scores. Cached in the database.
 */
export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await context.params;
    const id = sessionIdSchema.parse(rawId);

    const result = await getResult(id);
    if (!result) throw new ApiError(409, "Submit the test before requesting explanations.");

    const cached = await getStoredAiExplanations(id);
    if (cached && Object.keys(cached).length > 0) {
      return ok<AiExplanationsResponse>({ available: true, explanations: cached });
    }
    if (!isAiConfigured()) return ok<AiExplanationsResponse>({ available: false, explanations: {} });

    const explanations = await generateExplanations(result.reviews);
    if (!explanations) return ok<AiExplanationsResponse>({ available: false, explanations: {} });

    if (Object.keys(explanations).length > 0) await saveAiExplanations(id, explanations);
    return ok<AiExplanationsResponse>({ available: true, explanations });
  } catch (error) {
    return handleError(error);
  }
}

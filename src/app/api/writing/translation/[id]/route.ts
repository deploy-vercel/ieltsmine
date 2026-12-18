import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { sessionIdSchema, translationCheckSchema } from "@/server/validation/schemas";
import { gradeExercise } from "@/server/writing/service";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/writing/translation/:id – body { answer }. Grades the English translation. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    rateLimit(request, "translation-check", 15, 60_000);
    const { id } = await context.params;
    const { answer } = translationCheckSchema.parse(await readJson(request));
    return ok(await gradeExercise(sessionIdSchema.parse(id), answer));
  } catch (error) {
    return handleError(error);
  }
}

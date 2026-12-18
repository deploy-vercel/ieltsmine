import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { translationPracticeSchema } from "@/server/validation/schemas";
import { createExercise } from "@/server/writing/service";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/writing/translation – body { level, topic }. Returns a new Bangla sentence to translate. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "translation-new", 20, 60_000);
    const { level, topic, source } = translationPracticeSchema.parse(await readJson(request));
    return ok(await createExercise(level, topic, source), 201);
  } catch (error) {
    return handleError(error);
  }
}

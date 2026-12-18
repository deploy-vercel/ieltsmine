import { checkWriting } from "@/server/ai/writing-coach";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { writingCheckSchema } from "@/server/validation/schemas";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/writing/check – body { text }. Returns mistakes, corrected text, Bangla and a Band 8–9 version. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "writing-check", 15, 60_000);
    const { text } = writingCheckSchema.parse(await readJson(request));
    return ok({ original: text, analysis: await checkWriting(text) });
  } catch (error) {
    return handleError(error);
  }
}

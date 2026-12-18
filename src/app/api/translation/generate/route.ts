import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { translateBanglaSchema } from "@/server/validation/schemas";
import { translateBangla } from "@/server/translation/service";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/translation/generate – body { text }. Returns the three English versions (not saved). */
export async function POST(request: Request) {
  try {
    rateLimit(request, "translation-generate", 10, 60_000);
    const { text } = translateBanglaSchema.parse(await readJson(request));
    return ok({ translation: await translateBangla(text) });
  } catch (error) {
    return handleError(error);
  }
}

import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { saveTranslationSchema } from "@/server/validation/schemas";
import { listTranslations, saveTranslation } from "@/server/translation/service";

export const dynamic = "force-dynamic";

/** GET /api/translation – every saved translation, newest first. */
export async function GET() {
  try {
    return ok({ items: await listTranslations() });
  } catch (error) {
    return handleError(error);
  }
}

/** POST /api/translation – saves a translation (Bangla + beginner/medium/advanced English). */
export async function POST(request: Request) {
  try {
    rateLimit(request, "translation-save", 30, 60_000);
    const input = saveTranslationSchema.parse(await readJson(request));
    return ok({ item: await saveTranslation(input) }, 201);
  } catch (error) {
    return handleError(error);
  }
}

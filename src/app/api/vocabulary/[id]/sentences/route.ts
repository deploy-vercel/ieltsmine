import { handleError, ok } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { numericIdSchema } from "@/server/validation/schemas";
import { getOrCreateVocabularySentences, getSavedVocabularySentences } from "@/server/vocabulary/sentences";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

/** GET /api/vocabulary/:id/sentences – saved sentences only (never calls the AI). `sentences` is null if none yet. */
export async function GET(_request: Request, context: Context) {
  try {
    const id = numericIdSchema.parse((await context.params).id);
    return ok({ sentences: await getSavedVocabularySentences(id) });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * POST /api/vocabulary/:id/sentences – returns the 3 saved IELTS example sentences (with Bangla).
 * If the word has none yet, the AI writes them once and they are saved; later calls read the database.
 * Only the AI path is rate limited.
 */
export async function POST(request: Request, context: Context) {
  try {
    const id = numericIdSchema.parse((await context.params).id);
    const result = await getOrCreateVocabularySentences(id, () => rateLimit(request, "vocab-sentences", 12, 60_000));
    return ok(result, result.created ? 201 : 200);
  } catch (error) {
    return handleError(error);
  }
}

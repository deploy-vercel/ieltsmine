import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { addWordSchema, wordLabQuerySchema } from "@/server/validation/schemas";
import { addWordLab, listWordLab } from "@/server/word-lab/service";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** GET /api/word-lab?q= – every saved word (newest first), optionally filtered. */
export async function GET(request: Request) {
  try {
    const { q } = wordLabQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return ok({ items: await listWordLab(q) });
  } catch (error) {
    return handleError(error);
  }
}

/** POST /api/word-lab – body { word }. AI writes meaning + 3 IELTS sentences with Bangla, then it is saved. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "word-lab", 10, 60_000);
    const { word } = addWordSchema.parse(await readJson(request));
    const result = await addWordLab(word);
    return ok(result, result.created ? 201 : 200);
  } catch (error) {
    return handleError(error);
  }
}

import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { addWordSchema, vocabularyQuerySchema } from "@/server/validation/schemas";
import { addWord } from "@/server/vocabulary/add-word";
import { listVocabulary } from "@/server/vocabulary/repository";

export const maxDuration = 30;

/** POST /api/vocabulary – body { word }. AI fills meaning/synonyms/antonyms, then it is saved to Neon. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "add-word", 10, 60_000);
    const { word } = addWordSchema.parse(await readJson(request));
    const result = await addWord(word);
    return ok(result, result.created ? 201 : 200);
  } catch (error) {
    return handleError(error);
  }
}

export const dynamic = "force-dynamic";

/** GET /api/vocabulary?q=&letter=&page=&pageSize= – list / search / filter / paginate. */
export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const input = vocabularyQuerySchema.parse(params);
    return ok(await listVocabulary(input));
  } catch (error) {
    return handleError(error);
  }
}

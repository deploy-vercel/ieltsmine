import { checkExpressionSentence } from "@/server/ai/expression-coach";
import { getExpression } from "@/server/expressions/service";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { expressionSentenceSchema } from "@/server/validation/schemas";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/expressions/sentence – body { id, sentence }. AI shows where the mistakes are and the correct sentence. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "expression-sentence", 15, 60_000);
    const { id, sentence } = expressionSentenceSchema.parse(await readJson(request));
    const item = await getExpression(id);
    return ok(await checkExpressionSentence(item, sentence));
  } catch (error) {
    return handleError(error);
  }
}

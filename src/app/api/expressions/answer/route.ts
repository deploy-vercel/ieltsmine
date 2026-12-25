import { checkExpressionAnswer } from "@/server/expressions/service";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { expressionAnswerSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** POST /api/expressions/answer – body { id, selected }. Grades a meaning question against the database. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "expression-answer", 120, 60_000);
    const { id, selected } = expressionAnswerSchema.parse(await readJson(request));
    return ok(await checkExpressionAnswer(id, selected));
  } catch (error) {
    return handleError(error);
  }
}

import { createExpressionQuiz } from "@/server/expressions/service";
import { handleError, ok } from "@/server/http";
import { expressionQuizSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** GET /api/expressions/quiz?kind=&count= – random questions: an expression and 4 Bangla meanings (no answers included). */
export async function GET(request: Request) {
  try {
    const { kind, count } = expressionQuizSchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return ok({ questions: await createExpressionQuiz(kind, count) });
  } catch (error) {
    return handleError(error);
  }
}

import { createConnectorQuiz } from "@/server/connectors/service";
import { handleError, ok } from "@/server/http";
import { connectorQuizSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** GET /api/connectors/quiz?category=&count= – random questions: a connector and 4 Bangla meanings (no answers included). */
export async function GET(request: Request) {
  try {
    const { category, count } = connectorQuizSchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return ok({ questions: await createConnectorQuiz(category, count) });
  } catch (error) {
    return handleError(error);
  }
}

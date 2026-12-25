import { listExpressions } from "@/server/expressions/service";
import { handleError, ok } from "@/server/http";
import { expressionsQuerySchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** GET /api/expressions?kind=expression|idiom – every expression/idiom with its Bangla meaning and example. */
export async function GET(request: Request) {
  try {
    const { kind } = expressionsQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return ok({ items: await listExpressions(kind) });
  } catch (error) {
    return handleError(error);
  }
}

import { ApiError } from "@/server/errors";
import { handleError, ok } from "@/server/http";
import { getResult } from "@/server/tests/service";
import { sessionIdSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** GET /api/tests/:id/result – stored result of a submitted test. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const result = await getResult(sessionIdSchema.parse(id));
    if (!result) throw new ApiError(409, "This test has not been submitted yet.");
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

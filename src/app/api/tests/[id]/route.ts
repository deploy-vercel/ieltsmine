import { handleError, ok } from "@/server/http";
import { getTest } from "@/server/tests/service";
import { sessionIdSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** GET /api/tests/:id – restores an in-progress test (e.g. after a page refresh). */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return ok(await getTest(sessionIdSchema.parse(id)));
  } catch (error) {
    return handleError(error);
  }
}

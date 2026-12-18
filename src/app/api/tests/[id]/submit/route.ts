import { handleError, ok, readJson } from "@/server/http";
import { submitTest } from "@/server/tests/service";
import { sessionIdSchema, submitTestSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** POST /api/tests/:id/submit – body { answers }. Scores deterministically against stored answers. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { answers } = submitTestSchema.parse(await readJson(request));
    return ok(await submitTest(sessionIdSchema.parse(id), answers));
  } catch (error) {
    return handleError(error);
  }
}

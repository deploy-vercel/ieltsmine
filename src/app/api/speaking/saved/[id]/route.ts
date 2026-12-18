import { ApiError } from "@/server/errors";
import { handleError, ok } from "@/server/http";
import { deleteSpeaking } from "@/server/speaking/service";
import { numericIdSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** DELETE /api/speaking/saved/:id */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!(await deleteSpeaking(numericIdSchema.parse(id)))) throw new ApiError(404, "Saved session not found.");
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}

import { handleError, ok } from "@/server/http";
import { ApiError } from "@/server/errors";
import { numericIdSchema } from "@/server/validation/schemas";
import { deleteWordLab } from "@/server/word-lab/service";

export const dynamic = "force-dynamic";

/** DELETE /api/word-lab/:id – removes a saved word. */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!(await deleteWordLab(numericIdSchema.parse(id)))) throw new ApiError(404, "Word not found.");
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}

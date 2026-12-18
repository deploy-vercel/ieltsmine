import { ApiError } from "@/server/errors";
import { handleError, ok } from "@/server/http";
import { numericIdSchema } from "@/server/validation/schemas";
import { deleteWriting } from "@/server/writing/service";

export const dynamic = "force-dynamic";

/** DELETE /api/writing/saved/:id */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!(await deleteWriting(numericIdSchema.parse(id)))) throw new ApiError(404, "Saved item not found.");
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}

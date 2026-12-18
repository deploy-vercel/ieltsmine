import { handleError, ok } from "@/server/http";
import { numericIdSchema } from "@/server/validation/schemas";
import { deleteTranslation } from "@/server/translation/service";

export const dynamic = "force-dynamic";

/** DELETE /api/translation/:id – removes a saved translation. */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return ok({ deleted: await deleteTranslation(numericIdSchema.parse(id)) });
  } catch (error) {
    return handleError(error);
  }
}

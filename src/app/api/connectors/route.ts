import { listConnectors } from "@/server/connectors/service";
import { handleError, ok } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/connectors – every connector (number, category, meaning, example, source image). */
export async function GET() {
  try {
    return ok({ items: await listConnectors() });
  } catch (error) {
    return handleError(error);
  }
}

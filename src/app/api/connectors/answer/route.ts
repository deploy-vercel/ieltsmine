import { checkConnectorAnswer } from "@/server/connectors/service";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { connectorAnswerSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** POST /api/connectors/answer – body { id, selected }. Grades a meaning question against the database. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "connector-answer", 120, 60_000);
    const { id, selected } = connectorAnswerSchema.parse(await readJson(request));
    return ok(await checkConnectorAnswer(id, selected));
  } catch (error) {
    return handleError(error);
  }
}

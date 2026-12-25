import { checkConnectorSentence } from "@/server/ai/connector-coach";
import { getConnector } from "@/server/connectors/service";
import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { connectorSentenceSchema } from "@/server/validation/schemas";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** POST /api/connectors/sentence – body { id, sentence }. AI shows where the mistakes are and the correct sentence. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "connector-sentence", 15, 60_000);
    const { id, sentence } = connectorSentenceSchema.parse(await readJson(request));
    const item = await getConnector(id);
    return ok(await checkConnectorSentence(item, sentence));
  } catch (error) {
    return handleError(error);
  }
}

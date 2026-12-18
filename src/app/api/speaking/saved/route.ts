import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { listSpeaking, saveSpeaking } from "@/server/speaking/service";
import { saveSpeakingSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** GET /api/speaking/saved – the student's saved conversations, newest first. */
export async function GET() {
  try {
    return ok({ items: await listSpeaking() });
  } catch (error) {
    return handleError(error);
  }
}

/** POST /api/speaking/saved – keeps a conversation (transcript + summary) in the database. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "speaking-save", 20, 60_000);
    const input = saveSpeakingSchema.parse(await readJson(request));
    return ok({ item: await saveSpeaking(input) }, 201);
  } catch (error) {
    return handleError(error);
  }
}

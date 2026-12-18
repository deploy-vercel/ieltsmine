import { handleError, ok, readJson } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { saveWritingSchema } from "@/server/validation/schemas";
import { listWriting, saveWriting } from "@/server/writing/service";

export const dynamic = "force-dynamic";

/** GET /api/writing/saved – the student's saved corrections, newest first. */
export async function GET() {
  try {
    return ok({ items: await listWriting() });
  } catch (error) {
    return handleError(error);
  }
}

/** POST /api/writing/saved – keeps a correction in the database. */
export async function POST(request: Request) {
  try {
    rateLimit(request, "writing-save", 30, 60_000);
    const input = saveWritingSchema.parse(await readJson(request));
    return ok({ item: await saveWriting(input) }, 201);
  } catch (error) {
    return handleError(error);
  }
}

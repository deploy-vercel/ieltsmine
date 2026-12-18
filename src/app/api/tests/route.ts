import { handleError, ok, readJson } from "@/server/http";
import { createTest } from "@/server/tests/service";
import { createTestSchema } from "@/server/validation/schemas";

export const dynamic = "force-dynamic";

/** POST /api/tests – body { questionCount, durationMinutes }. Returns a randomized test without answers. */
export async function POST(request: Request) {
  try {
    const input = createTestSchema.parse(await readJson(request));
    return ok(await createTest(input), 201);
  } catch (error) {
    return handleError(error);
  }
}

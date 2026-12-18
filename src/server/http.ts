import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "./errors";

const NO_STORE = { "Cache-Control": "no-store" };

export function ok<T>(body: T, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
}

export function handleError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status, headers: NO_STORE });
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Invalid input.",
        details: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
      },
      { status: 400, headers: NO_STORE },
    );
  }
  console.error("[api] Unexpected error:", error);
  return NextResponse.json(
    { error: "Something went wrong on our side. Please try again." },
    { status: 500, headers: NO_STORE },
  );
}

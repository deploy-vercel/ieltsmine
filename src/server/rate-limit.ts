import { ApiError } from "./errors";

const buckets = new Map<string, number[]>();

/**
 * Small in-memory sliding-window limiter (per server instance). Protects the paid AI endpoint
 * from being hammered. For multi-instance production use a shared store such as Redis.
 */
export function rateLimit(request: Request, name: string, limit: number, windowMs: number): void {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    throw new ApiError(429, "Too many requests. Please wait a minute and try again.");
  }
  hits.push(now);
  buckets.set(key, hits);

  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
}

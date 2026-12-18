import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

/**
 * Loads .env.local / .env for CLI scripts (Next.js does this itself for the app).
 * Strips a UTF-8 BOM first (Windows editors add one) – otherwise the first key becomes "\uFEFFDATABASE_URL".
 * Like Next.js, real environment variables win over file values, and .env.local wins over .env.
 */
export function loadEnv(): void {
  for (const name of [".env.local", ".env"]) {
    const file = path.join(process.cwd(), name);
    if (!existsSync(file)) continue;
    const values = parseEnv(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
    for (const [key, value] of Object.entries(values)) {
      if (process.env[key] === undefined) process.env[key] = value;
    }
  }
}

import { neon } from "@neondatabase/serverless";
import { getDatabaseUrl } from "../env";

export type QueryExecutor = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;

const globalForDb = globalThis as unknown as { __ieltsmineExecutor?: QueryExecutor };

function createNeonExecutor(): QueryExecutor {
  const sql = neon(getDatabaseUrl());
  return async (text, params = []) => {
    const rows = await sql.query(text, params);
    return rows as Record<string, unknown>[];
  };
}

/**
 * Runs a parameterised query against Neon over HTTP.
 * Always pass user input through `params` ($1, $2, ...) – never string-concatenate it.
 */
export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  globalForDb.__ieltsmineExecutor ??= createNeonExecutor();
  const rows = await globalForDb.__ieltsmineExecutor(text, params);
  return rows as T[];
}

/** Test hook: lets the offline self-test run the real services against an in-memory Postgres. */
export function setQueryExecutor(executor: QueryExecutor | undefined): void {
  globalForDb.__ieltsmineExecutor = executor;
}

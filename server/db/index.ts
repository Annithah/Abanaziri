import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { env } from "../env";
import * as schema from "./schema";

/**
 * The database. PostgreSQL through postgres.js in every real environment. For tests and for running
 * locally without Docker, `DATABASE_URL=pglite://<folder>` (or `pglite://memory`) runs an embedded
 * Postgres (PGlite) instead; both speak the same SQL and the same Drizzle API.
 */
export type Db = PostgresJsDatabase<typeof schema>;
export { schema };

interface Holder {
  db?: Db;
  ready?: Promise<Db>;
  close?: () => Promise<void>;
}
// Survives hot reloads in development, so connections are not leaked.
const holder = ((globalThis as { __abanaziriDb?: Holder }).__abanaziriDb ??= {});

async function open(url: string): Promise<Db> {
  if (url.startsWith("pglite:")) {
    const dir = url.replace(/^pglite:(\/\/)?/, "");
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const client = dir === "memory" || dir === "" ? new PGlite() : new PGlite(dir);
    holder.close = () => client.close();
    // Same query builder at runtime; only the driver's raw result type differs.
    return drizzle(client, { schema }) as unknown as Db;
  }
  const postgres = (await import("postgres")).default;
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const client = postgres(url, { max: 10, idle_timeout: 30, prepare: false });
  holder.close = () => client.end({ timeout: 5 });
  return drizzle(client, { schema });
}

export async function getDb(): Promise<Db> {
  if (holder.db) return holder.db;
  holder.ready ??= open(env().DATABASE_URL).then((db) => (holder.db = db));
  return holder.ready;
}

/** For tests and scripts: use this database instead of DATABASE_URL. */
export function setDb(db: Db, close?: () => Promise<void>) {
  holder.db = db;
  holder.ready = Promise.resolve(db);
  if (close) holder.close = close;
}

export async function closeDb() {
  await holder.close?.();
  delete holder.db;
  delete holder.ready;
  delete holder.close;
}

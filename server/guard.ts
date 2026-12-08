import { createHash } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import type { Db } from "./db";
import { auditLog, loginAttempts, rateLimits } from "./db/schema";
import type { Viewer } from "./auth";

/** Thrown when a visitor sends too much too quickly. */
export class RateLimitError extends Error {
  readonly status = 429;
  constructor(readonly retryAfterSec: number) {
    super("Too many attempts. Please wait a little and try again.");
    this.name = "RateLimitError";
  }
}

/** Hash an IP or visitor id before it touches the database: no raw personal identifiers stored. */
export function fingerprint(value: string): string {
  return createHash("sha256").update(`abanaziri:${value}`).digest("hex").slice(0, 32);
}

/**
 * A fixed-window limit kept in Postgres, so it holds across restarts and server instances.
 * `key` should already include the action, e.g. `contact:<ip hash>`.
 */
export async function rateLimit(db: Db, key: string, max: number, windowSec: number) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`CASE WHEN ${rateLimits.resetAt} < now() THEN 1 ELSE ${rateLimits.count} + 1 END`,
        resetAt: sql`CASE WHEN ${rateLimits.resetAt} < now() THEN ${resetAt.toISOString()}::timestamptz ELSE ${rateLimits.resetAt} END`,
      },
    })
    .returning();
  if (row && row.count > max) {
    throw new RateLimitError(
      Math.max(1, Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000)),
    );
  }
}

/* ---------------------------------------------------------------- sign-in lockout with backoff */

/** After 5 failures: 1 minute, then doubling (2, 4, 8 …) up to one hour. */
export function lockoutSeconds(failures: number): number {
  if (failures < 5) return 0;
  return Math.min(3600, 60 * 2 ** (failures - 5));
}

export async function checkLockout(db: Db, email: string): Promise<number> {
  const [row] = await db.select().from(loginAttempts).where(eq(loginAttempts.email, email));
  if (!row?.lockedUntil) return 0;
  const left = Math.ceil((row.lockedUntil.getTime() - Date.now()) / 1000);
  return left > 0 ? left : 0;
}

export async function recordLoginFailure(db: Db, email: string) {
  const [row] = await db
    .insert(loginAttempts)
    .values({ email, failures: 1, lastFailedAt: new Date() })
    .onConflictDoUpdate({
      target: loginAttempts.email,
      set: { failures: sql`${loginAttempts.failures} + 1`, lastFailedAt: new Date() },
    })
    .returning();
  const wait = lockoutSeconds(row?.failures ?? 0);
  if (wait > 0)
    await db
      .update(loginAttempts)
      .set({ lockedUntil: new Date(Date.now() + wait * 1000) })
      .where(eq(loginAttempts.email, email));
}

export async function clearLoginFailures(db: Db, email: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.email, email));
}

/* ------------------------------------------------------------------------------- audit log */

export async function audit(
  db: Db,
  viewer: Pick<Viewer, "id" | "email"> | null,
  action: string,
  entity: string,
  entityId?: string | null,
  detail?: Record<string, unknown>,
  ip?: string | null,
) {
  await db.insert(auditLog).values({
    userId: viewer?.id ?? null,
    userEmail: viewer?.email ?? null,
    action,
    entity,
    entityId: entityId ?? null,
    detail: detail ?? null,
    ip: ip ? fingerprint(ip) : null,
  });
}

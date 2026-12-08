/**
 * Request helpers shared by the server functions. Only ever called inside a handler, so none of
 * this (nor anything it imports from server/) reaches the browser bundle.
 */
import { getRequest, getRequestIP } from "@tanstack/react-start/server";
import { requireViewer, type Viewer } from "@server/auth";
import { getDb, type Db } from "@server/db";
import { fingerprint } from "@server/guard";
import { assertAccess, type Access, type Area } from "@server/rbac";

export interface Ctx {
  db: Db;
  headers: Headers;
  ip: string | null;
}

export async function ctx(): Promise<Ctx> {
  const request = getRequest();
  return {
    db: await getDb(),
    headers: request.headers,
    ip: getRequestIP({ xForwardedFor: true }) ?? null,
  };
}

/** The signed-in admin, checked for `access` to `area` on the server. Throws 401/403 otherwise. */
export async function adminCtx(
  area?: Area,
  access: Access = "write",
): Promise<Ctx & { viewer: Viewer }> {
  const c = await ctx();
  const viewer = await requireViewer(c.headers);
  if (area) assertAccess(viewer.roles, area, access);
  return { ...c, viewer };
}

/** A stable, anonymous key for rate limits: the hashed IP (or "unknown"). */
export const ipKey = (c: Ctx) => fingerprint(c.ip ?? "unknown");

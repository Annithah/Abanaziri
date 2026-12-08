import { createFileRoute } from "@tanstack/react-router";
import { getAuth } from "@server/auth";
import { getDb } from "@server/db";
import { checkLockout, clearLoginFailures, recordLoginFailure } from "@server/guard";

/**
 * Better Auth's endpoints (/api/auth/*). Sign-in is wrapped with an account lockout: after 5 wrong
 * passwords the account waits 1 minute, then 2, 4, 8 … up to an hour (on top of Better Auth's own
 * per-IP rate limit).
 */
async function handle(request: Request): Promise<Response> {
  const auth = await getAuth();
  const url = new URL(request.url);
  if (request.method !== "POST" || !url.pathname.endsWith("/sign-in/email")) {
    return auth.handler(request);
  }
  let email = "";
  try {
    const body = (await request.clone().json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return Response.json({ message: "Invalid request" }, { status: 400 });
  }
  const db = await getDb();
  const wait = email ? await checkLockout(db, email) : 0;
  if (wait > 0) {
    return Response.json(
      {
        code: "LOCKED",
        message: `Too many wrong passwords. Try again in ${Math.ceil(wait / 60)} minute${wait > 60 ? "s" : ""}.`,
      },
      { status: 429, headers: { "retry-after": String(wait) } },
    );
  }
  const response = await auth.handler(request);
  if (email) {
    if (response.status === 401 || response.status === 403) await recordLoginFailure(db, email);
    else if (response.ok) await clearLoginFailures(db, email);
  }
  return response;
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => handle(request),
      POST: ({ request }) => handle(request),
    },
  },
});

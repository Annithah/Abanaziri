import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z, ZodError } from "zod";
import { isProd } from "@server/env";
import * as pub from "@server/public";
import { ctx } from "./ctx";

/** Turns validation errors into one readable sentence for the visitor. */
async function friendly<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof ZodError)
      throw new Error(error.issues[0]?.message ?? "Please check the form.");
    throw error;
  }
}

const anything = (input: unknown) => input as Record<string, unknown>;
const ipOf = (c: Awaited<ReturnType<typeof ctx>>) => c.ip ?? "unknown";

export const contactFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => pub.contactInput.parse(anything(i)))
  .handler(({ data }) =>
    friendly(async () => {
      const c = await ctx();
      return pub.submitContact(c.db, ipOf(c), data);
    }),
  );

export const prayerFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => pub.prayerInput.parse(anything(i)))
  .handler(({ data }) =>
    friendly(async () => {
      const c = await ctx();
      return pub.postPrayer(c.db, ipOf(c), data);
    }),
  );

/** An anonymous, random visitor id in an httpOnly cookie: counts "I prayed" once per person. */
function visitorId(): string {
  let id = getCookie("abanaziri_visitor");
  if (!id || !/^[\w-]{16,64}$/.test(id)) {
    id = crypto.randomUUID();
    setCookie("abanaziri_visitor", id, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd(),
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return id;
}

export const prayedFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => z.object({ id: z.string().max(80) }).parse(i))
  .handler(({ data }) =>
    friendly(async () => {
      const c = await ctx();
      return pub.prayFor(c.db, visitorId(), data.id);
    }),
  );

export const rsvpFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => pub.rsvpInput.parse(anything(i)))
  .handler(({ data }) =>
    friendly(async () => {
      const c = await ctx();
      return pub.rsvpEvent(c.db, ipOf(c), data);
    }),
  );

export const subscribeFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => pub.subscribeInput.parse(anything(i)))
  .handler(({ data }) =>
    friendly(async () => {
      const c = await ctx();
      return pub.subscribe(c.db, ipOf(c), data);
    }),
  );

const tokenInput = z.object({ token: z.string().max(100) });

export const confirmSubscriptionFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => tokenInput.parse(i))
  .handler(async ({ data }) => {
    try {
      return await pub.confirmSubscription((await ctx()).db, data.token);
    } catch {
      return { ok: false };
    }
  });

export const unsubscribeFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => tokenInput.parse(i))
  .handler(async ({ data }) => {
    try {
      return await pub.unsubscribe((await ctx()).db, data.token);
    } catch {
      return { ok: false };
    }
  });

export const applyFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => pub.applicationInput.parse(anything(i)))
  .handler(({ data }) =>
    friendly(async () => {
      const c = await ctx();
      return pub.applyMembership(c.db, ipOf(c), data);
    }),
  );

export const searchFn = createServerFn({ method: "GET" })
  .validator((i: unknown) => z.object({ q: z.string().max(100) }).parse(i))
  .handler(async ({ data }) => {
    if (data.q.trim().length < 2) return [];
    return pub.search((await ctx()).db, data.q);
  });

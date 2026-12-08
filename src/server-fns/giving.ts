import { createServerFn } from "@tanstack/react-start";
import { z, ZodError } from "zod";
import { stripeEnabled } from "@server/env";
import * as giving from "@server/giving";
import { ctx } from "./ctx";

const friendly = (error: unknown): never => {
  if (error instanceof ZodError)
    throw new Error(error.issues[0]?.message ?? "Please check the form.");
  throw error;
};

/** True when Stripe keys are configured; otherwise the Give page stays in prototype mode. */
export const givingStatusFn = createServerFn({ method: "GET" }).handler(async () => ({
  enabled: stripeEnabled(),
}));

export const checkoutFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => giving.checkoutInput.parse(i))
  .handler(async ({ data }) => {
    const c = await ctx();
    return giving.createCheckout(c.db, c.ip ?? "unknown", data).catch(friendly);
  });

export const checkoutResultFn = createServerFn({ method: "GET" })
  .validator((i: unknown) => z.object({ sessionId: z.string().max(200) }).parse(i))
  .handler(async ({ data }) => {
    try {
      return await giving.checkoutResult((await ctx()).db, data.sessionId);
    } catch {
      return null;
    }
  });

export const portalLinkFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => z.object({ email: z.string().max(200) }).parse(i))
  .handler(async ({ data }) => {
    const c = await ctx();
    return giving.requestPortalLink(c.db, c.ip ?? "unknown", data.email).catch(friendly);
  });

export const portalFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => z.object({ token: z.string().max(400) }).parse(i))
  .handler(async ({ data }) => giving.portalUrl(data.token));

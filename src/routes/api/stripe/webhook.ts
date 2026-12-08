import { createFileRoute } from "@tanstack/react-router";
import { getDb } from "@server/db";
import { handleStripeEvent, verifyEvent } from "@server/giving";

/** Stripe → us. The signature is verified on the raw body before anything is read. */
export const Route = createFileRoute("/api/stripe/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.text();
        let event;
        try {
          event = verifyEvent(body, request.headers.get("stripe-signature"));
        } catch {
          return new Response("Invalid signature", { status: 400 });
        }
        try {
          const result = await handleStripeEvent(await getDb(), event);
          return Response.json({ received: true, ...result });
        } catch (error) {
          console.error("[stripe webhook]", event.type, error);
          return new Response("Webhook handler failed", { status: 500 });
        }
      },
    },
  },
});

/**
 * Online giving with Stripe (test mode until live keys are set): Checkout for one-time and monthly
 * gifts, the $20 member contribution as a monthly subscription, the Customer Portal for donors to
 * manage monthly gifts, and the webhook that records every payment.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import Stripe from "stripe";
import { z } from "zod";
import type { Db } from "./db";
import * as t from "./db/schema";
import { env, stripeEnabled } from "./env";
import { fingerprint, rateLimit } from "./guard";
import { addLight } from "./lights";
import { sendMailSafely } from "./mail";
import { currentMonth, TIME_ZONE } from "./time";

export const MEMBER_FUND = "Member contribution";
export const MEMBER_AMOUNT = 20;

let client: Stripe | undefined;
export function stripe(): Stripe {
  const key = env().STRIPE_SECRET_KEY;
  if (!key) throw new GivingError("Online giving is not switched on yet.");
  client ??= new Stripe(key, { appInfo: { name: "Abanaziri Ministry" } });
  return client;
}
/** For tests: use a stub client. */
export function setStripe(next: Stripe | undefined) {
  client = next;
}

export class GivingError extends Error {
  readonly status = 400;
}

/* ----------------------------------------------------------------------------- checkout */

export const checkoutInput = z.object({
  amount: z.number().int().min(1, "The smallest gift is $1").max(50_000),
  frequency: z.enum(["one_time", "monthly"]),
  fund: z.string().trim().min(1).max(80),
  name: z.string().trim().max(120).default(""),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email().max(200)]).default(""),
  /** The $20 monthly member contribution. */
  member: z.boolean().default(false),
});

export async function createCheckout(db: Db, ip: string, input: z.input<typeof checkoutInput>) {
  const v = checkoutInput.parse(input);
  if (!stripeEnabled()) throw new GivingError("Online giving is not switched on yet.");
  await rateLimit(db, `checkout:${fingerprint(ip)}`, 20, 3600);

  const member = v.member;
  const fund = member ? MEMBER_FUND : v.fund;
  const amount = member ? MEMBER_AMOUNT : v.amount;
  const frequency = member ? "monthly" : v.frequency;
  if (!member) {
    const [known] = await db
      .select()
      .from(t.funds)
      .where(and(eq(t.funds.name, fund), eq(t.funds.active, true)));
    if (!known) throw new GivingError("Please choose one of the funds on the page.");
  }
  const app = env().APP_URL;
  const metadata = {
    fund,
    frequency,
    donorName: v.name,
    kind: member ? "member_contribution" : "gift",
  };
  const fixedPrice = member ? env().STRIPE_PRICE_MEMBER_MONTHLY : undefined;
  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = fixedPrice
    ? { price: fixedPrice, quantity: 1 }
    : {
        quantity: 1,
        price_data: {
          currency: "aud",
          unit_amount: amount * 100,
          product_data: {
            name: member ? "Abanaziri member contribution" : `Gift to Abanaziri Ministry: ${fund}`,
          },
          ...(frequency === "monthly" ? { recurring: { interval: "month" as const } } : {}),
        },
      };

  const session = await stripe().checkout.sessions.create({
    mode: frequency === "monthly" ? "subscription" : "payment",
    line_items: [lineItem],
    metadata,
    ...(v.email ? { customer_email: v.email } : {}),
    ...(frequency === "monthly"
      ? { subscription_data: { metadata, description: `Monthly gift: ${fund}` } }
      : {
          submit_type: "donate" as const,
          customer_creation: "always" as const,
          payment_intent_data: { metadata, description: `Gift: ${fund}` },
        }),
    success_url: `${app}/give/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${app}/give/cancel`,
  });
  if (!session.url) throw new GivingError("Stripe did not return a checkout page.");
  await db
    .insert(t.donations)
    .values({
      stripeSessionId: session.id,
      amountCents: amount * 100,
      frequency,
      fund,
      status: "pending",
      donorName: v.name,
      donorEmail: v.email,
    })
    .onConflictDoNothing();
  return { url: session.url };
}

/** What the success page shows: read from our database, filled in by the webhook. */
export async function checkoutResult(db: Db, sessionId: string) {
  const id = z
    .string()
    .regex(/^cs_[\w]+$/)
    .max(200)
    .parse(sessionId);
  const [d] = await db.select().from(t.donations).where(eq(t.donations.stripeSessionId, id));
  if (!d) return null;
  return {
    amount: d.amountCents / 100,
    fund: d.fund,
    frequency: d.frequency,
    status: d.status,
    receipt: Boolean(d.receiptSentAt),
  };
}

/* ------------------------------------------------------------------- donor portal link */

const PORTAL_TTL_MS = 60 * 60 * 1000;
const secret = () => env().BETTER_AUTH_SECRET ?? "dev-only-secret-change-me-dev-only-secret";

export function signPortalToken(customerId: string, expires = Date.now() + PORTAL_TTL_MS): string {
  const body = `${customerId}.${expires}`;
  const mac = createHmac("sha256", secret()).update(`portal:${body}`).digest("base64url");
  return Buffer.from(`${body}.${mac}`).toString("base64url");
}

export function readPortalToken(token: string): string | null {
  let raw: string;
  try {
    raw = Buffer.from(token, "base64url").toString();
  } catch {
    return null;
  }
  const [customerId, expires, mac] = raw.split(".");
  if (!customerId || !expires || !mac) return null;
  const want = createHmac("sha256", secret())
    .update(`portal:${customerId}.${expires}`)
    .digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(want);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(expires) < Date.now()) return null;
  return customerId;
}

/**
 * Donors manage monthly gifts in the Stripe Customer Portal. The link is emailed, never shown,
 * so knowing someone's email address is not enough to open their portal.
 */
export async function requestPortalLink(db: Db, ip: string, email: string) {
  const address = z.string().trim().toLowerCase().email().max(200).parse(email);
  await rateLimit(db, `portal:${fingerprint(ip)}`, 5, 3600);
  const [gift] = await db
    .select()
    .from(t.recurringGifts)
    .where(eq(t.recurringGifts.donorEmail, address))
    .orderBy(sql`${t.recurringGifts.createdAt} desc`)
    .limit(1);
  if (gift)
    await sendMailSafely({
      to: address,
      subject: "Manage your monthly gift",
      text: "Use the button below to change or stop your monthly gift to Abanaziri Ministry, or to update your card. The link works for one hour.",
      action: {
        label: "Manage my gift",
        url: `${env().APP_URL}/give/manage?token=${signPortalToken(gift.stripeCustomerId)}`,
      },
    });
  return { ok: true };
}

export async function portalUrl(token: string) {
  const customer = readPortalToken(token);
  if (!customer)
    throw new GivingError("This link has expired. Ask for a new one on the Give page.");
  const session = await stripe().billingPortal.sessions.create({
    customer,
    return_url: `${env().APP_URL}/give`,
  });
  return { url: session.url };
}

/* ---------------------------------------------------------------------------- webhook */

/** Verifies Stripe's signature on the raw body. Anything unsigned or tampered with is refused. */
export function verifyEvent(body: string, signature: string | null): Stripe.Event {
  const whsec = env().STRIPE_WEBHOOK_SECRET;
  if (!whsec || !signature) throw new GivingError("Missing webhook signature");
  return Stripe.webhooks.constructEvent(body, signature, whsec);
}

const subscriptionOf = (invoice: Stripe.Invoice): string | null => {
  const sub = invoice.parent?.subscription_details?.subscription;
  return typeof sub === "string" ? sub : (sub?.id ?? null);
};
const customerOf = (c: string | { id: string } | null | undefined) =>
  typeof c === "string" ? c : (c?.id ?? null);

async function sendReceipt(db: Db, donationId: string) {
  const [d] = await db.select().from(t.donations).where(eq(t.donations.id, donationId));
  if (!d || !d.donorEmail || d.receiptSentAt) return;
  const date = d.createdAt.toLocaleDateString("en-AU", { dateStyle: "long", timeZone: TIME_ZONE });
  const ok = await sendMailSafely({
    to: d.donorEmail,
    subject: "Thank you: your gift receipt",
    text: [
      `Dear ${d.donorName || "friend"},`,
      `Thank you for your ${d.frequency === "monthly" ? "monthly " : ""}gift to Abanaziri Ministry. Your light has joined the story.`,
      `Receipt\nDate: ${date}\nAmount: $${(d.amountCents / 100).toFixed(2)} ${d.currency.toUpperCase()}\nFund: ${d.fund}\nReference: ${d.stripeInvoiceId ?? d.stripePaymentIntentId ?? d.id}`,
      "Abanaziri Ministry, Yarrabilba, Queensland. ABN: [TO CONFIRM]",
      "DGR status: [TO CONFIRM]. Until the ministry's Deductible Gift Recipient status is confirmed, please do not claim this gift as a tax deduction.",
      d.frequency === "monthly"
        ? "To change or stop a monthly gift, use “Manage my monthly gift” on the Give page."
        : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
  });
  if (ok)
    await db.update(t.donations).set({ receiptSentAt: new Date() }).where(eq(t.donations.id, d.id));
}

async function memberByEmail(db: Db, email: string) {
  if (!email) return null;
  const [m] = await db
    .select()
    .from(t.members)
    .where(
      and(sql`lower(${t.members.email}) = ${email.toLowerCase()}`, isNull(t.members.deletedAt)),
    );
  return m ?? null;
}

/** Records one Stripe event. Each event id is handled once, even when Stripe retries. */
export async function handleStripeEvent(
  db: Db,
  event: Stripe.Event,
): Promise<{ handled: boolean }> {
  const fresh = await db
    .insert(t.stripeEvents)
    .values({ id: event.id, type: event.type })
    .onConflictDoNothing()
    .returning();
  if (!fresh.length) return { handled: false };

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object;
        const email = (s.customer_details?.email ?? s.customer_email ?? "").toLowerCase();
        const name = s.metadata?.["donorName"] || s.customer_details?.name || "";
        const fund = s.metadata?.["fund"] ?? "Where needed most";
        const kind =
          s.metadata?.["kind"] === "member_contribution" ? "member_contribution" : "gift";
        if (s.mode === "payment") {
          const paid = s.payment_status === "paid";
          const values = {
            stripeSessionId: s.id,
            stripePaymentIntentId:
              typeof s.payment_intent === "string"
                ? s.payment_intent
                : (s.payment_intent?.id ?? null),
            stripeCustomerId: customerOf(s.customer),
            amountCents: s.amount_total ?? 0,
            currency: s.currency ?? "aud",
            frequency: "one_time" as const,
            fund,
            status: paid ? ("succeeded" as const) : ("pending" as const),
            donorName: name,
            donorEmail: email,
          };
          const [row] = await db
            .insert(t.donations)
            .values(values)
            .onConflictDoUpdate({ target: t.donations.stripeSessionId, set: values })
            .returning();
          if (row && paid) {
            await addLight(db, "gift", row.id);
            await sendReceipt(db, row.id);
          }
        } else if (s.mode === "subscription") {
          const subId =
            typeof s.subscription === "string" ? s.subscription : (s.subscription?.id ?? null);
          const customer = customerOf(s.customer);
          if (subId && customer) {
            const member = kind === "member_contribution" ? await memberByEmail(db, email) : null;
            await db
              .insert(t.recurringGifts)
              .values({
                stripeSubscriptionId: subId,
                stripeCustomerId: customer,
                kind,
                memberId: member?.id ?? null,
                donorName: name,
                donorEmail: email,
                amountCents: s.amount_total ?? 0,
                fund,
                status: "active",
              })
              .onConflictDoUpdate({
                target: t.recurringGifts.stripeSubscriptionId,
                set: {
                  donorEmail: email,
                  donorName: name,
                  memberId: member?.id ?? null,
                  status: "active",
                },
              });
            if (member && !member.stripeCustomerId)
              await db
                .update(t.members)
                .set({ stripeCustomerId: customer })
                .where(eq(t.members.id, member.id));
          }
          // The pending row from checkout becomes the first monthly payment when its invoice is paid.
          await db
            .delete(t.donations)
            .where(and(eq(t.donations.stripeSessionId, s.id), eq(t.donations.status, "pending")));
        }
        break;
      }

      case "invoice.paid": {
        const inv = event.data.object;
        const subId = subscriptionOf(inv);
        if (!subId) break;
        const meta = inv.parent?.subscription_details?.metadata ?? {};
        const [gift] = await db
          .select()
          .from(t.recurringGifts)
          .where(eq(t.recurringGifts.stripeSubscriptionId, subId));
        const email = (inv.customer_email ?? gift?.donorEmail ?? "").toLowerCase();
        const kind =
          gift?.kind ?? (meta["kind"] === "member_contribution" ? "member_contribution" : "gift");
        const fund = gift?.fund ?? meta["fund"] ?? "Where needed most";
        const member =
          kind === "member_contribution"
            ? gift?.memberId
              ? { id: gift.memberId }
              : await memberByEmail(db, email)
            : null;
        const [row] = await db
          .insert(t.donations)
          .values({
            stripeInvoiceId: inv.id,
            stripeSubscriptionId: subId,
            stripeCustomerId: customerOf(inv.customer),
            amountCents: inv.amount_paid,
            currency: inv.currency,
            frequency: "monthly",
            fund,
            status: "succeeded",
            donorName: gift?.donorName || meta["donorName"] || inv.customer_name || "",
            donorEmail: email,
            memberId: member?.id ?? null,
          })
          .onConflictDoNothing()
          .returning();
        if (member) {
          const month = currentMonth(
            new Date((inv.status_transitions?.paid_at ?? inv.created) * 1000),
          );
          await db
            .insert(t.contributions)
            .values({
              memberId: member.id,
              month,
              amountCents: inv.amount_paid,
              method: "stripe",
              status: "paid",
              stripeInvoiceId: inv.id,
            })
            .onConflictDoUpdate({
              target: [t.contributions.memberId, t.contributions.month],
              set: {
                status: "paid",
                method: "stripe",
                stripeInvoiceId: inv.id,
                amountCents: inv.amount_paid,
              },
            });
        }
        if (row) {
          await addLight(db, "gift", row.id);
          await sendReceipt(db, row.id);
        }
        break;
      }

      case "invoice.payment_failed": {
        const inv = event.data.object;
        const subId = subscriptionOf(inv);
        if (!subId) break;
        const [gift] = await db
          .select()
          .from(t.recurringGifts)
          .where(eq(t.recurringGifts.stripeSubscriptionId, subId));
        if (gift?.kind === "member_contribution" && gift.memberId) {
          await db
            .insert(t.contributions)
            .values({
              memberId: gift.memberId,
              month: currentMonth(),
              method: "stripe",
              status: "late",
              amountCents: inv.amount_due,
            })
            .onConflictDoNothing();
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const end = sub.items.data[0]?.current_period_end;
        await db
          .update(t.recurringGifts)
          .set({
            status: event.type === "customer.subscription.deleted" ? "canceled" : sub.status,
            ...(end ? { currentPeriodEnd: new Date(end * 1000) } : {}),
          })
          .where(eq(t.recurringGifts.stripeSubscriptionId, sub.id));
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object;
        const pi =
          typeof charge.payment_intent === "string"
            ? charge.payment_intent
            : charge.payment_intent?.id;
        if (pi && charge.refunded)
          await db
            .update(t.donations)
            .set({ status: "refunded" })
            .where(eq(t.donations.stripePaymentIntentId, pi));
        break;
      }

      default:
        break;
    }
  } catch (error) {
    // Let Stripe retry: forget that we saw this event.
    await db.delete(t.stripeEvents).where(eq(t.stripeEvents.id, event.id));
    throw error;
  }
  return { handled: true };
}

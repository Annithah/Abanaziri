/**
 * Everything a visitor can send: contact, prayer, "I prayed", RSVP, newsletter, membership and
 * search. Each input is validated with zod, rate-limited per (hashed) IP, and protected by a
 * honeypot field that people never see and bots fill in.
 */
import { randomBytes } from "node:crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./db";
import * as t from "./db/schema";
import { env } from "./env";
import { fingerprint, rateLimit } from "./guard";
import { eventIcs } from "./ics";
import { addLight } from "./lights";
import { sendMailSafely } from "./mail";
import { formatDateTime } from "./time";

/** Bots fill every field; people never see this one. A filled honeypot is accepted and dropped. */
const honeypot = z.string().max(200).optional().default("");
const email = z.string().trim().toLowerCase().email("Please enter a valid email").max(200);

export class PublicError extends Error {
  readonly status = 400;
}

/* --------------------------------------------------------------------------- contact */

export const contactInput = z.object({
  first: z.string().trim().min(1).max(80),
  last: z.string().trim().min(1).max(80),
  email,
  subject: z.string().trim().min(2).max(200),
  topic: z.string().trim().min(1).max(80),
  message: z.string().trim().min(10).max(5000),
  website: honeypot,
});

export async function submitContact(db: Db, ip: string, input: z.input<typeof contactInput>) {
  const v = contactInput.parse(input);
  if (v.website) return { ok: true };
  await rateLimit(db, `contact:${fingerprint(ip)}`, 5, 3600);
  const name = `${v.first} ${v.last}`;
  const [row] = await db
    .insert(t.contactMessages)
    .values({ name, email: v.email, topic: v.topic, subject: v.subject, text: v.message })
    .returning({ id: t.contactMessages.id });
  await sendMailSafely({
    to: env().MINISTRY_INBOX,
    replyTo: v.email,
    subject: `Website message: ${v.subject}`,
    text: `${name} <${v.email}> wrote about "${v.topic}":\n\n${v.message}\n\nReply to this email to answer, or open the Messages screen in the admin.`,
    action: { label: "Open Messages", url: `${env().APP_URL}/admin/messages` },
  });
  await sendMailSafely({
    to: v.email,
    subject: "We have your message",
    text: `Hello ${v.first},\n\nThank you for writing to Abanaziri Ministry. Your message about "${v.subject}" has arrived, and someone from the team will reply soon.\n\nMurakoze, and God bless you.`,
  });
  return { ok: true, id: row?.id };
}

/* ---------------------------------------------------------------------------- prayer */

export const prayerInput = z.object({
  text: z.string().trim().min(5).max(500),
  name: z.string().trim().max(40).default(""),
  anonymous: z.boolean().default(false),
  keepPrivate: z.boolean().default(false),
  category: z.string().trim().max(40).default("Other"),
  website: honeypot,
});

/** Every prayer waits for the prayer team: public ones appear only once approved. */
export async function postPrayer(db: Db, ip: string, input: z.input<typeof prayerInput>) {
  const v = prayerInput.parse(input);
  if (v.website) return { ok: true, status: "pending" as const };
  await rateLimit(db, `prayer:${fingerprint(ip)}`, 6, 3600);
  await db.insert(t.prayers).values({
    text: v.text,
    name: v.anonymous ? "" : v.name,
    anonymous: v.anonymous || !v.name,
    private: v.keepPrivate,
    category: v.category,
    status: "pending",
  });
  await sendMailSafely({
    to: env().MINISTRY_INBOX,
    subject: v.keepPrivate ? "A private prayer request" : "A prayer is waiting for approval",
    text: v.keepPrivate
      ? "A private prayer request has arrived for the prayer team. Open the admin to read it."
      : "A new prayer request is waiting on the Prayer Wall. It appears publicly once approved.",
    action: { label: "Open the Prayer Wall", url: `${env().APP_URL}/admin/prayers` },
  });
  return { ok: true, status: v.keepPrivate ? ("private" as const) : ("pending" as const) };
}

/** "I prayed": once per visitor (an anonymous cookie, hashed), and only on public prayers. */
export async function prayFor(db: Db, visitor: string, prayerId: string) {
  const id = z.string().max(80).parse(prayerId);
  const [prayer] = await db
    .select({ id: t.prayers.id })
    .from(t.prayers)
    .where(
      and(
        eq(t.prayers.id, id),
        eq(t.prayers.private, false),
        sql`${t.prayers.status} in ('public','answered')`,
        isNull(t.prayers.deletedAt),
      ),
    );
  if (!prayer) throw new PublicError("This prayer is not on the wall.");
  const inserted = await db
    .insert(t.prayerPrays)
    .values({ prayerId: id, visitor: fingerprint(visitor) })
    .onConflictDoNothing()
    .returning();
  if (inserted.length)
    await db
      .update(t.prayers)
      .set({ prayedCount: sql`${t.prayers.prayedCount} + 1` })
      .where(eq(t.prayers.id, id));
  const [row] = await db
    .select({ n: t.prayers.prayedCount })
    .from(t.prayers)
    .where(eq(t.prayers.id, id));
  return { count: row?.n ?? 0, counted: inserted.length > 0 };
}

/* ------------------------------------------------------------------------------ RSVP */

export const rsvpInput = z.object({
  eventId: z.string().max(80),
  name: z.string().trim().min(2).max(120),
  email,
  guests: z.number().int().min(1).max(20),
  website: honeypot,
});

export async function rsvpEvent(db: Db, ip: string, input: z.input<typeof rsvpInput>) {
  const v = rsvpInput.parse(input);
  if (v.website) return { ok: true };
  await rateLimit(db, `rsvp:${fingerprint(ip)}`, 10, 3600);
  const [event] = await db
    .select()
    .from(t.events)
    .where(
      and(eq(t.events.id, v.eventId), eq(t.events.published, true), isNull(t.events.deletedAt)),
    );
  if (!event) throw new PublicError("This event is not open for RSVPs.");

  const saved = await db.transaction(async (tx) => {
    if (event.capacity !== null) {
      // Lock the event row so two last-minute RSVPs cannot both take the final seat.
      await tx.execute(sql`select id from events where id = ${event.id} for update`);
      const [taken] = await tx
        .select({ n: sql<number>`coalesce(sum(${t.rsvps.guests}), 0)::int` })
        .from(t.rsvps)
        .where(and(eq(t.rsvps.eventId, event.id), eq(t.rsvps.status, "confirmed")));
      const left = event.capacity - (taken?.n ?? 0);
      if (v.guests > left)
        throw new PublicError(
          left > 0 ? `Only ${left} place${left === 1 ? "" : "s"} left.` : "This event is full.",
        );
    }
    const [row] = await tx
      .insert(t.rsvps)
      .values({ eventId: event.id, name: v.name, email: v.email, guests: v.guests })
      .returning();
    return row;
  });
  await addLight(db, "rsvp", saved?.id);

  const url = `${env().APP_URL}/events/${event.id}`;
  const when = event.startsAt
    ? formatDateTime(event.startsAt)
    : "Date to be confirmed: we will write.";
  await sendMailSafely({
    to: v.email,
    subject: `Your place is saved: ${event.title}`,
    text: `Hello ${v.name},\n\nYour place for ${event.title} is saved${v.guests > 1 ? ` (${v.guests} people)` : ""}.\n\nWhen: ${when}\nWhere: ${event.place}\n\n${event.summary}`,
    action: { label: "See the event", url },
    ...(event.startsAt
      ? {
          attachments: [
            {
              filename: "event.ics",
              contentType: "text/calendar; charset=utf-8; method=PUBLISH",
              content: eventIcs({
                id: event.id,
                title: event.title,
                start: event.startsAt,
                place: event.place,
                summary: event.summary,
                url,
              }),
            },
          ],
        }
      : {}),
  });
  return { ok: true };
}

/* ------------------------------------------------------------------------ newsletter */

export const subscribeInput = z.object({
  email,
  lang: z.enum(["en", "rw"]).default("en"),
  website: honeypot,
});

/** Double opt-in: nothing is sent to the address until its owner confirms. */
export async function subscribe(db: Db, ip: string, input: z.input<typeof subscribeInput>) {
  const v = subscribeInput.parse(input);
  if (v.website) return { ok: true };
  await rateLimit(db, `subscribe:${fingerprint(ip)}`, 5, 3600);
  const [existing] = await db
    .select()
    .from(t.newsletterSubscribers)
    .where(eq(t.newsletterSubscribers.email, v.email));
  // Say the same thing either way, so the form never reveals who is subscribed.
  if (existing?.confirmedAt && !existing.unsubscribedAt) return { ok: true };
  const token = randomBytes(24).toString("base64url");
  if (existing)
    await db
      .update(t.newsletterSubscribers)
      .set({ token, unsubscribedAt: null, confirmedAt: null, lang: v.lang })
      .where(eq(t.newsletterSubscribers.id, existing.id));
  else await db.insert(t.newsletterSubscribers).values({ email: v.email, token, lang: v.lang });
  await sendMailSafely({
    to: v.email,
    subject: "Please confirm your subscription",
    text: "Someone (we hope you) asked to receive news from Abanaziri Ministry. Confirm with the button below. If it was not you, ignore this email and nothing more will be sent.",
    action: {
      label: "Yes, send me the news",
      url: `${env().APP_URL}/newsletter/confirm?token=${token}`,
    },
  });
  return { ok: true };
}

const token = z
  .string()
  .min(20)
  .max(80)
  .regex(/^[\w-]+$/);

export async function confirmSubscription(db: Db, value: string) {
  const [row] = await db
    .update(t.newsletterSubscribers)
    .set({ confirmedAt: new Date(), unsubscribedAt: null })
    .where(eq(t.newsletterSubscribers.token, token.parse(value)))
    .returning();
  return { ok: Boolean(row) };
}

export async function unsubscribe(db: Db, value: string) {
  const [row] = await db
    .update(t.newsletterSubscribers)
    .set({ unsubscribedAt: new Date() })
    .where(eq(t.newsletterSubscribers.token, token.parse(value)))
    .returning();
  return { ok: Boolean(row) };
}

/* ------------------------------------------------------------------------ membership */

export const applicationInput = z.object({
  name: z.string().trim().min(2).max(160),
  email,
  phone: z.string().trim().max(40).default(""),
  region: z.string().trim().max(80).default(""),
  ministries: z.array(z.string().max(80)).max(10).default([]),
  letter: z.string().trim().min(40, "Please write a few sentences").max(6000),
  acceptsConstitution: z.literal(true, { message: "Please accept the constitution" }),
  website: honeypot,
});

export async function applyMembership(db: Db, ip: string, input: z.input<typeof applicationInput>) {
  const v = applicationInput.parse(input);
  if (v.website) return { ok: true };
  await rateLimit(db, `apply:${fingerprint(ip)}`, 3, 86400);
  const [row] = await db
    .insert(t.membershipApplications)
    .values({
      name: v.name,
      email: v.email,
      phone: v.phone || null,
      region: v.region || null,
      ministries: v.ministries,
      letter: v.letter,
      acceptsConstitution: true,
    })
    .returning();
  await addLight(db, "membership", row?.id);
  await sendMailSafely({
    to: env().MINISTRY_INBOX,
    replyTo: v.email,
    subject: `Membership request: ${v.name}`,
    text: `${v.name} <${v.email}> has asked to become a member.\n\nThe committee has 30 days to answer (by ${new Date(Date.now() + 30 * 86_400_000).toLocaleDateString("en-AU", { dateStyle: "long" })}).\n\n${v.letter}`,
    action: { label: "Open Applications", url: `${env().APP_URL}/admin/applications` },
  });
  await sendMailSafely({
    to: v.email,
    subject: "We have your request to join",
    text: `Hello ${v.name},\n\nThank you for asking to join Abanaziri Ministry. Your letter has reached the committee, which answers every request within 30 days. We will write to you here.\n\nMurakoze.`,
  });
  return { ok: true };
}

/* ----------------------------------------------------------------------------- search */

export interface SearchHit {
  kind: "ministry" | "programme" | "event" | "word";
  id: string;
  title: string;
  snippet: string;
  url: string;
}

/** Postgres full-text search over published ministries, programmes, events and words. */
export async function search(db: Db, query: string): Promise<SearchHit[]> {
  const q = z.string().trim().min(2).max(100).parse(query);
  const rows = await db.execute<{
    kind: SearchHit["kind"];
    id: string;
    title: string;
    snippet: string;
    rank: number;
  }>(sql`
    with q as (select websearch_to_tsquery('simple', ${q}) as query)
    select * from (
      select 'ministry' as kind, m.id, m.title,
        ts_headline('simple', m.purpose::text, q.query, 'MaxFragments=1,MaxWords=24,MinWords=8') as snippet,
        ts_rank(to_tsvector('simple', m.title || ' ' || m.title_rw || ' ' || m.purpose::text || ' ' || m.activities::text), q.query) as rank
      from ministries m, q
      where m.published and m.deleted_at is null
        and to_tsvector('simple', m.title || ' ' || m.title_rw || ' ' || m.purpose::text || ' ' || m.activities::text) @@ q.query
      union all
      select 'programme', p.slug, p.title,
        ts_headline('simple', p.summary, q.query, 'MaxFragments=1,MaxWords=24,MinWords=8'),
        ts_rank(to_tsvector('simple', p.title || ' ' || p.summary || ' ' || coalesce(s.body, '')), q.query)
      from programmes p
        left join (select programme_slug, string_agg(text, ' ') as body from programme_sections group by programme_slug) s
          on s.programme_slug = p.slug, q
      where p.published and p.deleted_at is null
        and to_tsvector('simple', p.title || ' ' || p.summary || ' ' || coalesce(s.body, '')) @@ q.query
      union all
      select 'event', e.id, e.title,
        ts_headline('simple', e.summary, q.query, 'MaxFragments=1,MaxWords=24,MinWords=8'),
        ts_rank(to_tsvector('simple', e.title || ' ' || e.summary || ' ' || e.place || ' ' || e.details::text), q.query)
      from events e, q
      where e.published and e.deleted_at is null
        and to_tsvector('simple', e.title || ' ' || e.summary || ' ' || e.place || ' ' || e.details::text) @@ q.query
      union all
      select 'word', w.id, w.word,
        w.meaning || ' · ' || w.reference,
        ts_rank(to_tsvector('simple', w.word || ' ' || w.meaning || ' ' || w.verse || ' ' || w.reference), q.query)
      from words_of_week w, q
      where w.deleted_at is null
        and to_tsvector('simple', w.word || ' ' || w.meaning || ' ' || w.verse || ' ' || w.reference) @@ q.query
    ) hits order by rank desc limit 20`);
  const list = Array.isArray(rows) ? rows : (rows as unknown as { rows: typeof rows }).rows;
  const urlOf: Record<SearchHit["kind"], (id: string) => string> = {
    ministry: () => "/ministries",
    programme: (id) => `/programmes/${id}`,
    event: (id) => `/events/${id}`,
    word: () => "/display",
  };
  return [...list].map((r) => ({
    kind: r.kind,
    id: r.id,
    title: r.title,
    snippet: r.snippet.replace(/<\/?b>/g, ""),
    url: urlOf[r.kind](r.id),
  }));
}

/**
 * Admin actions that are more than a save: they send email, create records or export data.
 * Every function receives the already-authorised viewer; the caller checks the area first.
 */
import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { createAdminUser, sendPasswordLink, setRoles, type Viewer } from "./auth";
import type { Db } from "./db";
import * as t from "./db/schema";
import { env } from "./env";
import { audit } from "./guard";
import { eventIcs } from "./ics";
import { sendMail, sendMailSafely } from "./mail";
import { assertAccess, isRole, ROLES, type Role } from "./rbac";
import { currentMonth, formatDateTime, invitationDeadline, noticeDays } from "./time";

export class ActionError extends Error {
  readonly status = 400;
}

/* ------------------------------------------------------------------------- applications */

export const STAGE_TO_STATUS = {
  New: "new",
  "Committee review": "under_review",
  Approved: "approved",
  Declined: "declined",
} as const;

export const moveApplicationInput = z.object({
  id: z.string().max(80),
  stage: z.enum(["New", "Committee review", "Approved", "Declined"]),
});

/** Moves a request on the kanban. Approving creates the member; approve and decline email them. */
export async function moveApplication(
  db: Db,
  viewer: Viewer,
  input: z.input<typeof moveApplicationInput>,
  ip: string | null = null,
) {
  const v = moveApplicationInput.parse(input);
  const status = STAGE_TO_STATUS[v.stage];
  const [app] = await db
    .select()
    .from(t.membershipApplications)
    .where(and(eq(t.membershipApplications.id, v.id), isNull(t.membershipApplications.deletedAt)));
  if (!app) throw new ActionError("This request no longer exists.");
  if (app.status === status) return { ok: true };
  const decided = status === "approved" || status === "declined";

  let memberId = app.memberId;
  if (status === "approved" && !memberId) {
    const [member] = await db
      .insert(t.members)
      .values({
        name: app.name,
        email: app.email,
        phone: app.phone,
        region: app.region || "Queensland",
        joinedOn: new Date().toISOString().slice(0, 10),
        ministryRoles: app.ministries,
        isDemo: app.isDemo,
      })
      .returning();
    memberId = member?.id ?? null;
  }
  if (app.status === "approved" && status !== "approved" && memberId) {
    // Undoing an approval takes back the membership it created.
    await db.update(t.members).set({ deletedAt: new Date() }).where(eq(t.members.id, memberId));
    memberId = null;
  }
  await db
    .update(t.membershipApplications)
    .set({
      status,
      decidedAt: decided ? new Date() : null,
      decidedBy: decided ? viewer.id : null,
      memberId,
    })
    .where(eq(t.membershipApplications.id, app.id));

  if (status === "approved")
    await sendMailSafely({
      to: app.email,
      subject: "Welcome to Abanaziri Ministry",
      text: `Dear ${app.name},\n\nThe committee has accepted your request: you are now a member of Abanaziri Ministry. Murakaza neza, welcome to the family.\n\nMembers give $20 a month to support our programmes. You can set this up online, or give in person.`,
      action: { label: "Set up my monthly contribution", url: `${env().APP_URL}/give?fund=member` },
    });
  if (status === "declined")
    await sendMailSafely({
      to: app.email,
      subject: "About your request to join",
      text: `Dear ${app.name},\n\nThank you for your request to join Abanaziri Ministry. After prayer and discussion the committee is not able to accept it at this time. You are always welcome at our gatherings, and you may write to us with any question.\n\nGod bless you.`,
    });
  await audit(db, viewer, "move", "applications", app.id, { from: app.status, to: status }, ip);
  return { ok: true, memberId };
}

/* -------------------------------------------------------------------------------- users */

export const inviteInput = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  name: z.string().trim().min(1).max(120),
  roles: z.array(z.enum(ROLES)).min(1).max(ROLES.length),
});

export async function inviteUser(
  db: Db,
  viewer: Viewer,
  input: z.input<typeof inviteInput>,
  ip: string | null = null,
) {
  const v = inviteInput.parse(input);
  const { id, created } = await createAdminUser({ ...v, grantedBy: viewer.id });
  await sendMailSafely({
    to: v.email,
    subject: "You are invited to the Abanaziri admin",
    text: `Hello ${v.name},\n\n${viewer.name} has invited you to help run the Abanaziri Ministry website. A second email lets you choose your password.`,
    action: { label: "Open the admin", url: `${env().APP_URL}/admin` },
  });
  await sendPasswordLink(v.email);
  await audit(db, viewer, created ? "invite" : "reinvite", "users", id, { roles: v.roles }, ip);
  return { id };
}

export const rolesInput = z.object({
  userId: z.string().max(80),
  roles: z.array(z.enum(ROLES)).max(ROLES.length),
  disabled: z.boolean(),
});

export async function updateUser(
  db: Db,
  viewer: Viewer,
  input: z.input<typeof rolesInput>,
  ip: string | null = null,
) {
  const v = rolesInput.parse(input);
  if (v.userId === viewer.id && (!v.roles.includes("legal_representative") || v.disabled))
    throw new ActionError(
      "You cannot remove your own full access. Ask another legal representative.",
    );
  await setRoles(db, v.userId, v.roles, viewer.id);
  await db.update(t.users).set({ disabled: v.disabled }).where(eq(t.users.id, v.userId));
  if (v.disabled) await db.delete(t.sessions).where(eq(t.sessions.userId, v.userId));
  await audit(
    db,
    viewer,
    "update",
    "users",
    v.userId,
    { roles: v.roles, disabled: v.disabled },
    ip,
  );
  return { ok: true };
}

/* ----------------------------------------------------------------------------- messages */

export const replyInput = z.object({
  id: z.string().max(80),
  text: z.string().trim().min(2).max(10000),
});

export async function replyToMessage(
  db: Db,
  viewer: Viewer,
  input: z.input<typeof replyInput>,
  ip: string | null = null,
) {
  const v = replyInput.parse(input);
  const [m] = await db.select().from(t.contactMessages).where(eq(t.contactMessages.id, v.id));
  if (!m) throw new ActionError("This message no longer exists.");
  await sendMail({
    to: m.email,
    replyTo: env().MINISTRY_INBOX,
    subject: `Re: ${m.subject}`,
    text: `${v.text}\n\n—\n${viewer.name}, Abanaziri Ministry\n\nYou wrote:\n${m.text}`,
  });
  await db
    .update(t.contactMessages)
    .set({ status: "replied", repliedAt: new Date(), repliedBy: viewer.id })
    .where(eq(t.contactMessages.id, m.id));
  await audit(db, viewer, "reply", "messages", m.id, undefined, ip);
  return { ok: true };
}

/* --------------------------------------------------------------------------- newsletter */

export const newsletterInput = z.object({
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(20).max(20000),
  test: z.boolean().default(false),
});

/** Sends to every confirmed subscriber, in batches of 25, each with its own unsubscribe link. */
export async function sendNewsletter(
  db: Db,
  viewer: Viewer,
  input: z.input<typeof newsletterInput>,
  ip: string | null = null,
) {
  const v = newsletterInput.parse(input);
  const app = env().APP_URL;
  if (v.test) {
    await sendMail({ to: viewer.email, subject: `[Test] ${v.subject}`, text: v.body });
    return { sent: 1, test: true };
  }
  const [issue] = await db
    .insert(t.newsletterIssues)
    .values({ subject: v.subject, body: v.body, status: "sending", createdBy: viewer.id })
    .returning();
  const people = await db
    .select()
    .from(t.newsletterSubscribers)
    .where(
      and(
        isNotNull(t.newsletterSubscribers.confirmedAt),
        isNull(t.newsletterSubscribers.unsubscribedAt),
      ),
    );
  let sent = 0;
  for (let i = 0; i < people.length; i += 25) {
    const batch = people.slice(i, i + 25);
    const results = await Promise.all(
      batch.map((p) => {
        const unsubscribe = `${app}/newsletter/unsubscribe?token=${p.token}`;
        return sendMailSafely({
          to: p.email,
          subject: v.subject,
          text: `${v.body}\n\nYou receive this because you subscribed on our website. Unsubscribe: ${unsubscribe}`,
          headers: {
            "List-Unsubscribe": `<${unsubscribe}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });
      }),
    );
    sent += results.filter(Boolean).length;
  }
  if (issue)
    await db
      .update(t.newsletterIssues)
      .set({ status: "sent", sentCount: sent, sentAt: new Date() })
      .where(eq(t.newsletterIssues.id, issue.id));
  await audit(db, viewer, "send", "newsletter", issue?.id, { subject: v.subject, sent }, ip);
  return { sent, test: false };
}

/* ---------------------------------------------------------------------------- assemblies */

/** Emails every active member with an address. Refuses when the constitutional notice has passed. */
export async function sendAssemblyInvitations(
  db: Db,
  viewer: Viewer,
  id: string,
  ip: string | null = null,
) {
  const [a] = await db
    .select()
    .from(t.assemblies)
    .where(eq(t.assemblies.id, z.string().max(80).parse(id)));
  if (!a) throw new ActionError("This assembly no longer exists.");
  if (!a.date) throw new ActionError("Set the date first.");
  const deadline = invitationDeadline(a.date, a.type);
  if (deadline.getTime() < Date.now())
    throw new ActionError(
      `Members must be invited ${noticeDays(a.type)} days ahead. That day has passed, so choose a later date.`,
    );
  const people = await db
    .select({ name: t.members.name, email: t.members.email })
    .from(t.members)
    .where(
      and(isNull(t.members.deletedAt), eq(t.members.status, "active"), isNotNull(t.members.email)),
    );
  let sent = 0;
  for (const p of people) {
    if (!p.email) continue;
    const ok = await sendMailSafely({
      to: p.email,
      subject: `Invitation: ${a.title}`,
      text: `Dear ${p.name},\n\nYou are invited to the ${a.type === "emergency" ? "emergency" : "ordinary"} General Assembly of Abanaziri Ministry.\n\nWhen: ${formatDateTime(a.date)}\n\nAgenda:\n${a.agenda}\n\nEvery member has a voice. Please come, or tell the secretary if you cannot.`,
      attachments: [
        {
          filename: "assembly.ics",
          contentType: "text/calendar; charset=utf-8; method=PUBLISH",
          content: eventIcs({
            id: a.id,
            title: a.title,
            start: a.date,
            hours: 3,
            place: "[VENUE TO CONFIRM]",
            summary: a.agenda,
            url: env().APP_URL,
          }),
        },
      ],
    });
    if (ok) sent++;
  }
  await db
    .update(t.assemblies)
    .set({ invitationsSentAt: new Date(), invitationsCount: sent })
    .where(eq(t.assemblies.id, a.id));
  await audit(db, viewer, "invite", "assemblies", a.id, { sent }, ip);
  return { sent };
}

/* -------------------------------------------------------------------------------- events */

export async function sendEventReminder(
  db: Db,
  viewer: Viewer,
  id: string,
  ip: string | null = null,
) {
  const [e] = await db
    .select()
    .from(t.events)
    .where(eq(t.events.id, z.string().max(80).parse(id)));
  if (!e) throw new ActionError("This event no longer exists.");
  const people = await db
    .select()
    .from(t.rsvps)
    .where(
      and(eq(t.rsvps.eventId, e.id), eq(t.rsvps.status, "confirmed"), eq(t.rsvps.isDemo, false)),
    );
  let sent = 0;
  for (const r of people) {
    const ok = await sendMailSafely({
      to: r.email,
      subject: `Reminder: ${e.title}`,
      text: `Hello ${r.name},\n\nA reminder that you saved ${r.guests > 1 ? `${r.guests} places` : "a place"} for ${e.title}.\n\nWhen: ${e.startsAt ? formatDateTime(e.startsAt) : "Date to be confirmed"}\nWhere: ${e.place}\n\nWe look forward to seeing you.`,
      action: { label: "See the event", url: `${env().APP_URL}/events/${e.id}` },
    });
    if (ok) {
      sent++;
      await db.update(t.rsvps).set({ reminderSentAt: new Date() }).where(eq(t.rsvps.id, r.id));
    }
  }
  await audit(db, viewer, "remind", "events", e.id, { sent }, ip);
  return { sent };
}

/* --------------------------------------------------------------------------------- exports */

export const EXPORTS = {
  members: "members",
  donations: "giving",
  subscribers: "newsletter",
  rsvps: "events",
  contributions: "contributions",
  audit: "audit",
} as const;
export type ExportKind = keyof typeof EXPORTS;

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  // Neutralise spreadsheet formulas (CSV injection) and quote everything.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};
export const toCsv = (rows: unknown[][]) => rows.map((r) => r.map(cell).join(",")).join("\r\n");

/** Builds a CSV export. Exports contain personal data, so every one is written to the audit log. */
export async function exportCsv(
  db: Db,
  viewer: Viewer,
  kind: ExportKind,
  opts: { eventId?: string } = {},
  ip: string | null = null,
) {
  assertAccess(viewer.roles, EXPORTS[kind], "read");
  let rows: unknown[][] = [];
  if (kind === "members") {
    const month = currentMonth();
    const list = await db
      .select()
      .from(t.members)
      .where(isNull(t.members.deletedAt))
      .orderBy(asc(t.members.name));
    const paid = await db.select().from(t.contributions).where(eq(t.contributions.month, month));
    rows = [
      ["Name", "Email", "Phone", "Region", "Joined", "Status", `Paid ${month}`, "Demo"],
      ...list.map((m) => [
        m.name,
        m.email,
        m.phone,
        m.region,
        m.joinedOn,
        m.status,
        paid.some((p) => p.memberId === m.id && p.status === "paid") ? "Paid" : "Not yet",
        m.isDemo ? "demo" : "",
      ]),
    ];
  } else if (kind === "donations") {
    const list = await db.select().from(t.donations).orderBy(desc(t.donations.createdAt));
    rows = [
      [
        "Date",
        "Donor",
        "Email",
        "Amount",
        "Currency",
        "Fund",
        "Frequency",
        "Status",
        "Stripe",
        "Demo",
      ],
      ...list.map((d) => [
        d.createdAt,
        d.donorName,
        d.donorEmail,
        (d.amountCents / 100).toFixed(2),
        d.currency.toUpperCase(),
        d.fund,
        d.frequency,
        d.status,
        d.stripePaymentIntentId ?? d.stripeInvoiceId ?? "",
        d.isDemo ? "demo" : "",
      ]),
    ];
  } else if (kind === "subscribers") {
    const list = await db
      .select()
      .from(t.newsletterSubscribers)
      .where(
        and(
          isNotNull(t.newsletterSubscribers.confirmedAt),
          isNull(t.newsletterSubscribers.unsubscribedAt),
        ),
      );
    rows = [
      ["Email", "Language", "Confirmed"],
      ...list.map((s) => [s.email, s.lang, s.confirmedAt]),
    ];
  } else if (kind === "rsvps") {
    const id = z.string().max(80).parse(opts.eventId);
    const list = await db
      .select()
      .from(t.rsvps)
      .where(eq(t.rsvps.eventId, id))
      .orderBy(asc(t.rsvps.createdAt));
    rows = [
      ["Name", "Email", "Guests", "Status", "When"],
      ...list.map((r) => [r.name, r.email, r.guests, r.status, r.createdAt]),
    ];
  } else if (kind === "contributions") {
    const list = await db
      .select({ c: t.contributions, name: t.members.name })
      .from(t.contributions)
      .innerJoin(t.members, eq(t.members.id, t.contributions.memberId))
      .orderBy(desc(t.contributions.month));
    rows = [
      ["Month", "Member", "Amount", "Method", "Status"],
      ...list.map(({ c, name }) => [
        c.month,
        name,
        (c.amountCents / 100).toFixed(2),
        c.method,
        c.status,
      ]),
    ];
  } else if (kind === "audit") {
    const list = await db.select().from(t.auditLog).orderBy(desc(t.auditLog.createdAt)).limit(5000);
    rows = [
      ["When", "Who", "Action", "What", "Record"],
      ...list.map((a) => [a.createdAt, a.userEmail, a.action, a.entity, a.entityId]),
    ];
  }
  await audit(db, viewer, "export", kind, opts.eventId ?? null, { rows: rows.length - 1 }, ip);
  return { filename: `${kind}-${new Date().toISOString().slice(0, 10)}.csv`, csv: toCsv(rows) };
}

/* ------------------------------------------------------------------------------- audit log */

export async function auditPage(db: Db, page: number) {
  const size = 50;
  const rows = await db
    .select()
    .from(t.auditLog)
    .orderBy(desc(t.auditLog.id))
    .limit(size + 1)
    .offset(page * size);
  return {
    rows: rows.slice(0, size).map((r) => ({
      id: r.id,
      at: r.createdAt.toISOString(),
      who: r.userEmail ?? "system",
      action: r.action,
      entity: r.entity,
      entityId: r.entityId ?? "",
      detail: r.detail ? JSON.stringify(r.detail).slice(0, 300) : "",
    })),
    more: rows.length > size,
  };
}

/* -------------------------------------------------------------------------------- overview */

/** The Overview charts: real aggregates, each part only for roles that may read it. */
export async function overviewStats(db: Db, roles: readonly Role[]) {
  const can = (area: Parameters<typeof assertAccess>[1]) => {
    try {
      assertAccess(roles, area, "read");
      return true;
    } catch {
      return false;
    }
  };
  const since = new Date();
  since.setMonth(since.getMonth() - 4, 1);
  since.setHours(0, 0, 0, 0);

  const monthly = async (table: "prayers" | "lights" | "rsvps") => {
    const col = {
      prayers: t.prayers.createdAt,
      lights: t.lights.createdAt,
      rsvps: t.rsvps.createdAt,
    }[table];
    const real = {
      prayers: sql`${t.prayers.isSample} = false`,
      lights: sql`true`,
      rsvps: sql`${t.rsvps.isDemo} = false`,
    }[table];
    const from = { prayers: t.prayers, lights: t.lights, rsvps: t.rsvps }[table];
    return db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${col}), 'YYYY-MM')`,
        n: sql<number>`count(*)::int`,
      })
      .from(from)
      .where(and(gte(col, since), real))
      .groupBy(sql`1`);
  };

  const months = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(since);
    d.setMonth(since.getMonth() + i);
    return d.toISOString().slice(0, 7);
  });
  const series = (rows: { month: string; n: number }[]) =>
    months.map((m) => ({ month: m, value: rows.find((r) => r.month === m)?.n ?? 0 }));

  const [prayersByMonth, lightsByMonth, rsvpsByMonth] = await Promise.all([
    monthly("prayers"),
    monthly("lights"),
    monthly("rsvps"),
  ]);

  let giving: { month: string; value: number }[] | null = null;
  let givingTotal = 0;
  if (can("giving")) {
    const rows = await db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${t.donations.createdAt}), 'YYYY-MM')`,
        cents: sql<number>`coalesce(sum(${t.donations.amountCents}), 0)::int`,
      })
      .from(t.donations)
      .where(and(gte(t.donations.createdAt, since), eq(t.donations.status, "succeeded")))
      .groupBy(sql`1`);
    giving = months.map((m) => ({
      month: m,
      value: (rows.find((r) => r.month === m)?.cents ?? 0) / 100,
    }));
    givingTotal = giving.reduce((s, g) => s + g.value, 0);
  }

  let members: { total: number; paid: number; byRegion: { region: string; n: number }[] } | null =
    null;
  if (can("members")) {
    const list = await db
      .select({ id: t.members.id, region: t.members.region })
      .from(t.members)
      .where(and(isNull(t.members.deletedAt), eq(t.members.status, "active")));
    const paid = list.length
      ? await db
          .select({ n: sql<number>`count(*)::int` })
          .from(t.contributions)
          .where(
            and(
              eq(t.contributions.month, currentMonth()),
              eq(t.contributions.status, "paid"),
              inArray(
                t.contributions.memberId,
                list.map((m) => m.id),
              ),
            ),
          )
      : [{ n: 0 }];
    const regions = new Map<string, number>();
    for (const m of list) regions.set(m.region, (regions.get(m.region) ?? 0) + 1);
    members = {
      total: list.length,
      paid: paid[0]?.n ?? 0,
      byRegion: [...regions].map(([region, n]) => ({ region, n })),
    };
  }

  const [pending] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(t.prayers)
    .where(
      and(
        eq(t.prayers.status, "pending"),
        eq(t.prayers.private, false),
        isNull(t.prayers.deletedAt),
      ),
    );
  const [unread] = can("messages")
    ? await db
        .select({ n: sql<number>`count(*)::int` })
        .from(t.contactMessages)
        .where(and(eq(t.contactMessages.status, "new"), isNull(t.contactMessages.deletedAt)))
    : [{ n: 0 }];
  const [subs] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(t.newsletterSubscribers)
    .where(
      and(
        isNotNull(t.newsletterSubscribers.confirmedAt),
        isNull(t.newsletterSubscribers.unsubscribedAt),
      ),
    );

  return {
    months,
    prayers: series(prayersByMonth),
    lights: series(lightsByMonth),
    rsvps: series(rsvpsByMonth),
    giving,
    givingTotal,
    members,
    pendingPrayers: pending?.n ?? 0,
    unreadMessages: unread?.n ?? 0,
    subscribers: subs?.n ?? 0,
  };
}
export type OverviewStats = Awaited<ReturnType<typeof overviewStats>>;

export const roleList = (values: string[]) => values.filter(isRole);

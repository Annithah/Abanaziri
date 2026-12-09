/**
 * Fills an empty database with the prototype's content (src/content/*), keeping every
 * [PLACEHOLDER] / [TO CONFIRM] exactly as it is, plus the first admin from ADMIN_EMAIL.
 * Safe to run twice: existing rows are never overwritten.  Run with `npm run db:seed`.
 */
import { randomBytes } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sql } from "drizzle-orm";
import { events } from "../../src/content/events";
import { albums, gallery } from "../../src/content/gallery";
import { applications, giving, members, messages, subscribers } from "../../src/content/giving";
import { photoSources } from "../../src/content/images";
import { assemblies, leaders } from "../../src/content/leadership";
import { ministries } from "../../src/content/ministries";
import { prayers } from "../../src/content/prayers";
import { programmes } from "../../src/content/programmes";
import { home, lights, site } from "../../src/content/site";
import { testimonies } from "../../src/content/testimonies";
import { words } from "../../src/content/words";
import { createAdminUser } from "../auth";
import { ROLE_INFO, ROLES } from "../rbac";
import { closeDb, getDb, type Db } from "./index";
import * as t from "./schema";

const DAY = 86_400_000;

/** Stock photos that show children. Their stock licence stands in for consent (they are not
 * people of the ministry); the ministry's own photos of minors need written consent. */
const SHOWS_MINORS = new Set([
  "boy-writing",
  "child-dancing-church",
  "children-clapping",
  "children-faces",
  "girl-at-desk",
  "girl-writing-behind",
  "hands-up-class",
  "little-graduate",
  "mother-baby-reading",
  "mother-carrying-child",
  "mother-child-reading",
  "classroom-teal",
  "teacher-helping",
  "teacher-classroom",
  "notebook-student",
]);

export async function seed(db: Db, opts: { quiet?: boolean } = {}) {
  const log = (...a: unknown[]) => !opts.quiet && console.log(...a);

  await db
    .insert(t.roles)
    .values(ROLES.map((key) => ({ key, ...ROLE_INFO[key] })))
    .onConflictDoNothing();

  await db
    .insert(t.siteSettings)
    .values({
      id: "site",
      ...site,
      lightsOffset: lights.count,
      lightSources: lights.sources,
      hero: {
        eyebrow: home.eyebrow,
        titleTop: home.titleTop,
        titleGold: home.titleGold,
        titleEnd: home.titleEnd,
        text: home.text,
        stats: home.stats,
      },
      givingTiers: giving.tiers,
      givingBreakdown: giving.breakdown,
    })
    .onConflictDoNothing();
  await db
    .insert(t.heroMedia)
    .values({
      id: "hero",
      videoDesktop: home.videoDesktop,
      videoPhone: home.videoPhone,
      poster: home.poster,
      posterPhone: home.posterPhone,
    })
    .onConflictDoNothing();
  await db
    .insert(t.homepageSections)
    .values(home.sections.map((s, position) => ({ ...s, position })))
    .onConflictDoNothing();

  await db
    .insert(t.mediaAssets)
    .values(
      Object.entries(photoSources).map(([slug, p]) => ({
        slug,
        kind: "image" as const,
        url: `/images/${p.section}/${slug}-1600.webp`,
        urlSmall: `/images/${p.section}/${slug}-800.webp`,
        section: p.section,
        width: p.width,
        height: p.height,
        altEn: p.alt,
        credit: p.by,
        sourceUrl: p.page,
        licence: !p.page
          ? "Abanaziri Ministry"
          : p.page.includes("pexels.com")
            ? "Pexels Licence"
            : "Unsplash Licence",
        showsMinors: SHOWS_MINORS.has(slug),
        childConsent: SHOWS_MINORS.has(slug),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(t.ministries)
    .values(ministries.map((m, position) => ({ ...m, position })))
    .onConflictDoNothing();

  for (const [position, p] of programmes.entries()) {
    const [row] = await db
      .insert(t.programmes)
      .values({
        slug: p.slug,
        number: p.number,
        title: p.title,
        summary: p.summary,
        photo: p.photo,
        draft: p.draft,
        published: p.published,
        position,
      })
      .onConflictDoNothing()
      .returning();
    if (!row) continue;
    const sections = [
      ...p.intro.map((text, i) => ({ kind: "intro" as const, text, position: i })),
      ...p.activities.map((text, i) => ({ kind: "activity" as const, text, position: i })),
    ];
    if (sections.length)
      await db
        .insert(t.programmeSections)
        .values(sections.map((s) => ({ ...s, programmeSlug: p.slug })));
    if (p.stats.length)
      await db.insert(t.programmeStats).values(
        p.stats.map((s, i) => ({
          programmeSlug: p.slug,
          key: s.id,
          value: s.value,
          suffix: s.suffix ?? null,
          placeholder: s.placeholder,
          label: s.label,
          position: i,
        })),
      );
  }

  for (const e of events) {
    const [row] = await db
      .insert(t.events)
      .values({
        id: e.id,
        title: e.title,
        tag: e.tag,
        startsAt: e.date ? new Date(e.date) : null,
        place: e.place,
        summary: e.summary,
        details: e.details,
        photo: e.photo,
        featured: e.featured,
        capacity: e.capacity,
        published: e.published,
      })
      .onConflictDoNothing()
      .returning();
    if (row && e.rsvps.length)
      await db.insert(t.rsvps).values(
        e.rsvps.map((r) => ({
          eventId: e.id,
          name: r.name,
          email: r.email,
          guests: r.guests,
          isDemo: true,
        })),
      );
  }

  await db
    .insert(t.galleryAlbums)
    .values(albums.map((a, position) => ({ ...a, position })))
    .onConflictDoNothing();
  await db
    .insert(t.galleryItems)
    .values(
      gallery.map((g, position) => ({
        id: g.id,
        photo: g.photo,
        caption: g.caption,
        albumId: g.album,
        crop: g.crop,
        consent: g.childConsent,
        hidden: g.hidden,
        position,
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(t.prayers)
    .values(
      prayers.map((p, i) => ({
        id: p.id,
        text: p.text,
        name: p.name,
        anonymous: p.name === "Anonymous",
        private: p.status === "private",
        category: p.category,
        status: p.status === "private" ? ("pending" as const) : p.status,
        prayedCount: p.prayed,
        isSample: true,
        createdAt: new Date(Date.now() - (i + 1) * 3 * 3600_000),
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(t.wordsOfWeek)
    .values(
      words.map((w) => ({
        id: w.id,
        word: w.word,
        say: w.say,
        meaning: w.meaning,
        verse: w.verse,
        reference: w.reference,
        publishWeek: w.week || null,
      })),
    )
    .onConflictDoNothing();
  await db
    .insert(t.testimonies)
    .values(testimonies.map((v, position) => ({ ...v, audio: v.audio || null, position })))
    .onConflictDoNothing();
  await db
    .insert(t.leadership)
    .values(
      leaders.map((l, position) => ({
        id: l.id,
        role: l.role,
        roleRw: l.roleRw,
        name: l.name,
        bio: l.bio,
        termLabel: l.term,
        photo: l.photo || null,
        position,
      })),
    )
    .onConflictDoNothing();
  // Databases seeded before leaders had photos: give them their portrait, never overwrite one.
  for (const l of leaders.filter((x) => x.photo)) {
    await db
      .update(t.leadership)
      .set({ photo: l.photo })
      .where(sql`${t.leadership.id} = ${l.id} and ${t.leadership.photo} is null`);
  }
  await db
    .insert(t.assemblies)
    .values(
      assemblies.map((a) => ({
        id: a.id,
        title: a.title,
        type: a.kind === "Emergency" ? ("emergency" as const) : ("ordinary" as const),
        date: a.date ? new Date(a.date) : null,
        agenda: a.agenda,
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(t.funds)
    .values(giving.funds.map((name, position) => ({ name, position })))
    .onConflictDoNothing();

  /* ---------------------------------------------- demo records, clearly marked as demo */
  const [{ n: demoDonations } = { n: 0 }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(t.donations)
    .where(sql`${t.donations.isDemo}`);
  if (demoDonations === 0)
    await db.insert(t.donations).values(
      giving.donations.map((d, i) => ({
        amountCents: d.amount * 100,
        frequency: d.frequency === "Monthly" ? ("monthly" as const) : ("one_time" as const),
        fund: d.fund,
        status: "succeeded" as const,
        donorName: d.name,
        isDemo: true,
        createdAt: new Date(Date.now() - i * DAY),
      })),
    );

  const insertedMembers = await db
    .insert(t.members)
    .values(members.map((m) => ({ id: m.id, name: m.name, region: m.region, isDemo: true })))
    .onConflictDoNothing()
    .returning({ id: t.members.id });
  if (insertedMembers.length) {
    const month = new Date().toISOString().slice(0, 7);
    const paid = members.filter((m) => m.paid && insertedMembers.some((r) => r.id === m.id));
    if (paid.length)
      await db
        .insert(t.contributions)
        .values(
          paid.map((m) => ({ memberId: m.id, month, method: "manual" as const, isDemo: true })),
        );
  }

  const statusOf = {
    New: "new",
    "Committee review": "under_review",
    Approved: "approved",
    Declined: "declined",
  } as const;
  await db
    .insert(t.membershipApplications)
    .values(
      applications.map((a) => ({
        id: a.id,
        name: a.name,
        email: a.email,
        region: a.region,
        letter: a.letter,
        status: statusOf[a.stage],
        receivedAt: new Date(Date.now() - a.daysWaiting * DAY),
        isDemo: true,
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(t.contactMessages)
    .values(
      messages.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        topic: m.topic,
        subject: m.subject,
        text: m.text,
        isDemo: true,
      })),
    )
    .onConflictDoNothing();
  await db
    .insert(t.newsletterSubscribers)
    .values(
      subscribers.map((s) => ({
        email: s.email,
        token: randomBytes(24).toString("base64url"),
        confirmedAt: new Date(),
        isDemo: true,
      })),
    )
    .onConflictDoNothing();

  /* ------------------------------------------------------------------- the first admin */
  const email = process.env["ADMIN_EMAIL"];
  if (email) {
    const given = process.env["ADMIN_PASSWORD"];
    const password = given || randomBytes(12).toString("base64url");
    const { created } = await createAdminUser({
      email,
      name: process.env["ADMIN_NAME"] ?? "Site administrator",
      roles: ["legal_representative"],
      password,
    });
    if (created) {
      log(`\nAdmin account created: ${email}`);
      if (!given) log(`Password (shown once, change it after signing in): ${password}\n`);
    } else log(`Admin ${email} already exists; password unchanged.`);
  } else log("ADMIN_EMAIL is not set: no admin account created.");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const db = await getDb();
  await seed(db);
  console.log("Seed complete.");
  await closeDb();
}

import { and, asc, count, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import type {
  Application,
  ApplicationStage,
  Content,
  MediaInfo,
  MinistryEvent,
  Prayer,
} from "@/content/types";
import type { Db } from "../db";
import * as t from "../db/schema";
import { canRead, type Role } from "../rbac";
import { ago, currentMonth, dueBy, daysWaiting } from "../time";

export type Scope = "public" | "admin";
export type Lang = "en" | "rw";

export const stageOf: Record<(typeof t.applicationStatus.enumValues)[number], ApplicationStage> = {
  new: "New",
  under_review: "Committee review",
  approved: "Approved",
  declined: "Declined",
};

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

export function toMediaInfo(m: typeof t.mediaAssets.$inferSelect): MediaInfo {
  return {
    slug: m.slug,
    kind: m.kind,
    src: m.url,
    small: m.urlSmall,
    width: m.width ?? 1600,
    height: m.height ?? 1067,
    alt: m.altEn,
    altRw: m.altRw,
    credit: m.credit,
    sourceUrl: m.sourceUrl,
    licence: m.licence,
    showsMinors: m.showsMinors,
    childConsent: m.childConsent,
    peaks: m.peaks ?? null,
    seconds: m.durationSec ?? null,
  };
}

/** A photo of a minor without written consent is never shown publicly. */
export const publishable = (m: Pick<MediaInfo, "showsMinors" | "childConsent"> | undefined) =>
  !m || !m.showsMinors || m.childConsent;

export async function lightsCount(db: Db): Promise<number> {
  const [row] = await db.select({ n: count() }).from(t.lights);
  const [s] = await db.select({ offset: t.siteSettings.lightsOffset }).from(t.siteSettings);
  return (row?.n ?? 0) + (s?.offset ?? 0);
}

/**
 * Builds the `Content` the site and the admin read. Public: only published, consented, non-private
 * records, no personal data. Admin: what the viewer's roles may read, nothing more.
 */
export async function loadContent(
  db: Db,
  opts: { scope: Scope; roles?: readonly Role[]; lang?: Lang },
): Promise<Content> {
  const roles = opts.scope === "admin" ? (opts.roles ?? []) : [];
  const admin = opts.scope === "admin" && roles.length > 0;
  const may = (area: Parameters<typeof canRead>[1]) => admin && canRead(roles, area);
  const live = <T extends { deletedAt: unknown }>(table: T) => isNull(table.deletedAt as never);

  const [settings] = await db.select().from(t.siteSettings).where(eq(t.siteSettings.id, "site"));
  if (!settings) throw new Error("The database has not been seeded yet: run npm run db:seed.");
  const [hero] = await db.select().from(t.heroMedia).where(eq(t.heroMedia.id, "hero"));
  const sections = await db
    .select()
    .from(t.homepageSections)
    .orderBy(asc(t.homepageSections.position));

  const mediaRows = await db
    .select()
    .from(t.mediaAssets)
    .where(
      admin ? live(t.mediaAssets) : and(live(t.mediaAssets), eq(t.mediaAssets.private, false)),
    );
  const media: Record<string, MediaInfo> = {};
  for (const m of mediaRows) media[m.slug] = toMediaInfo(m);
  const okPhoto = (slug: string) => admin || publishable(media[slug]);

  const ministries = await db
    .select()
    .from(t.ministries)
    .where(admin ? live(t.ministries) : and(live(t.ministries), eq(t.ministries.published, true)))
    .orderBy(asc(t.ministries.position));

  const programmeRows = await db
    .select()
    .from(t.programmes)
    .where(admin ? live(t.programmes) : and(live(t.programmes), eq(t.programmes.published, true)))
    .orderBy(asc(t.programmes.position));
  const slugs = programmeRows.map((p) => p.slug);
  const sectionRows = slugs.length
    ? await db
        .select()
        .from(t.programmeSections)
        .where(inArray(t.programmeSections.programmeSlug, slugs))
        .orderBy(asc(t.programmeSections.position))
    : [];
  const statRows = slugs.length
    ? await db
        .select()
        .from(t.programmeStats)
        .where(inArray(t.programmeStats.programmeSlug, slugs))
        .orderBy(asc(t.programmeStats.position))
    : [];
  const partnerRows = slugs.length
    ? await db
        .select()
        .from(t.programmePartners)
        .where(inArray(t.programmePartners.programmeSlug, slugs))
        .orderBy(asc(t.programmePartners.position))
    : [];

  const eventRows = await db
    .select()
    .from(t.events)
    .where(admin ? live(t.events) : and(live(t.events), eq(t.events.published, true)))
    .orderBy(sql`${t.events.startsAt} asc nulls last`, asc(t.events.createdAt));
  const going = await db
    .select({ eventId: t.rsvps.eventId, n: sql<number>`coalesce(sum(${t.rsvps.guests}), 0)::int` })
    .from(t.rsvps)
    .where(eq(t.rsvps.status, "confirmed"))
    .groupBy(t.rsvps.eventId);
  const rsvpRows = may("events")
    ? await db
        .select()
        .from(t.rsvps)
        .where(eq(t.rsvps.status, "confirmed"))
        .orderBy(desc(t.rsvps.createdAt))
    : [];

  const albums = await db
    .select()
    .from(t.galleryAlbums)
    .where(live(t.galleryAlbums))
    .orderBy(asc(t.galleryAlbums.position));
  const galleryRows = await db
    .select()
    .from(t.galleryItems)
    .where(
      admin
        ? live(t.galleryItems)
        : and(
            live(t.galleryItems),
            eq(t.galleryItems.hidden, false),
            eq(t.galleryItems.consent, true),
          ),
    )
    .orderBy(asc(t.galleryItems.position), desc(t.galleryItems.createdAt));

  // Private prayers: never in a public query, and in the admin only for the prayer team.
  const prayerWhere = admin
    ? may("privatePrayers")
      ? live(t.prayers)
      : and(live(t.prayers), eq(t.prayers.private, false))
    : and(
        live(t.prayers),
        eq(t.prayers.private, false),
        or(eq(t.prayers.status, "public"), eq(t.prayers.status, "answered")),
      );
  const prayerRows = await db
    .select()
    .from(t.prayers)
    .where(prayerWhere)
    .orderBy(desc(t.prayers.createdAt))
    .limit(admin ? 500 : 120);

  const words = await db
    .select()
    .from(t.wordsOfWeek)
    .where(live(t.wordsOfWeek))
    .orderBy(asc(t.wordsOfWeek.createdAt));
  const testimonyRows = await db
    .select()
    .from(t.testimonies)
    .where(
      admin
        ? live(t.testimonies)
        : and(
            live(t.testimonies),
            eq(t.testimonies.published, true),
            eq(t.testimonies.consent, true),
          ),
    )
    .orderBy(asc(t.testimonies.position));
  const leaders = await db
    .select()
    .from(t.leadership)
    .where(live(t.leadership))
    .orderBy(asc(t.leadership.position));
  const fundRows = await db
    .select()
    .from(t.funds)
    .where(eq(t.funds.active, true))
    .orderBy(asc(t.funds.position));
  const assemblyRows = await db
    .select()
    .from(t.assemblies)
    .where(live(t.assemblies))
    .orderBy(sql`${t.assemblies.date} asc nulls last`);

  const recentLights = may("constellation")
    ? await db.select().from(t.lights).orderBy(desc(t.lights.createdAt)).limit(20)
    : [];
  const translations = Object.fromEntries(
    (await db.select().from(t.translations)).map((r) => [r.en, r.rw]),
  );

  /* ------------------------------------------------ admin-only collections, each role-gated */
  const month = currentMonth();
  const memberRows = may("members")
    ? await db.select().from(t.members).where(live(t.members)).orderBy(asc(t.members.name))
    : [];
  const paidRows = memberRows.length
    ? await db.select().from(t.contributions).where(eq(t.contributions.month, month))
    : [];
  const autopay = memberRows.length
    ? await db
        .select({ memberId: t.recurringGifts.memberId })
        .from(t.recurringGifts)
        .where(
          and(
            eq(t.recurringGifts.kind, "member_contribution"),
            eq(t.recurringGifts.status, "active"),
          ),
        )
    : [];
  const welfareRows = may("welfare")
    ? await db
        .select({ w: t.welfareNotes, author: t.users.name })
        .from(t.welfareNotes)
        .leftJoin(t.users, eq(t.users.id, t.welfareNotes.authorId))
        .where(live(t.welfareNotes))
        .orderBy(desc(t.welfareNotes.createdAt))
    : [];
  const applicationRows = may("applications")
    ? await db
        .select()
        .from(t.membershipApplications)
        .where(live(t.membershipApplications))
        .orderBy(asc(t.membershipApplications.receivedAt))
    : [];
  const messageRows = may("messages")
    ? await db
        .select()
        .from(t.contactMessages)
        .where(live(t.contactMessages))
        .orderBy(desc(t.contactMessages.createdAt))
        .limit(500)
    : [];
  const subscriberRows = may("newsletter")
    ? await db
        .select()
        .from(t.newsletterSubscribers)
        .where(isNull(t.newsletterSubscribers.unsubscribedAt))
        .orderBy(desc(t.newsletterSubscribers.createdAt))
    : [];
  const donationRows = may("giving")
    ? await db.select().from(t.donations).orderBy(desc(t.donations.createdAt)).limit(1000)
    : [];
  const teamRows = may("users") ? await db.select().from(t.users).orderBy(asc(t.users.name)) : [];
  const teamRoles = teamRows.length ? await db.select().from(t.userRoles) : [];

  /* --------------------------------------------------------------------------- assemble */
  const goingOf = (id: string) => going.find((g) => g.eventId === id)?.n ?? 0;

  const content: Content = {
    site: {
      address: settings.address,
      email: settings.email,
      phone: settings.phone,
      gatheringTimes: settings.gatheringTimes,
      facebook: settings.facebook,
      instagram: settings.instagram,
      youtube: settings.youtube,
      whatsapp: settings.whatsapp,
      loaderEnabled: settings.loaderEnabled,
      defaultTheme: settings.defaultTheme,
    },
    home: {
      ...settings.hero,
      stats: settings.hero.stats.map((st) => ({
        id: st.id,
        value: st.value,
        placeholder: st.placeholder,
        label: st.label,
        ...(st.suffix ? { suffix: st.suffix } : {}),
      })),
      videoDesktop: hero?.videoDesktop ?? "/media/hero.mp4",
      videoPhone: hero?.videoPhone ?? "/media/hero-mobile.mp4",
      poster: hero?.poster ?? "/media/hero-poster.jpg",
      posterPhone: hero?.posterPhone ?? hero?.poster ?? "/media/hero-poster.jpg",
      sections: sections.map((s) => ({
        id: s.id as Content["home"]["sections"][number]["id"],
        label: s.label,
        visible: s.visible,
        pattern: s.pattern as Content["home"]["sections"][number]["pattern"],
      })),
    },
    lights: {
      count: await lightsCount(db),
      sources: settings.lightSources,
      recent: recentLights.map((l) => ({
        id: l.id,
        source: l.source,
        at: l.createdAt.toISOString(),
      })),
    },
    ministries: ministries
      .filter((m) => okPhoto(m.photo))
      .map((m) => ({
        id: m.id,
        title: m.title,
        titleRw: m.titleRw,
        purpose: m.purpose,
        activities: m.activities,
        meets: m.meets,
        contact: m.contact,
        photo: m.photo,
        published: m.published,
      })),
    programmes: programmeRows.map((p) => ({
      slug: p.slug,
      number: p.number,
      title: p.title,
      summary: p.summary,
      intro: sectionRows
        .filter((s) => s.programmeSlug === p.slug && s.kind === "intro")
        .map((s) => s.text),
      activities: sectionRows
        .filter((s) => s.programmeSlug === p.slug && s.kind === "activity")
        .map((s) => s.text),
      stats: statRows
        .filter((s) => s.programmeSlug === p.slug)
        .map((s) => ({
          id: s.key,
          value: s.value,
          placeholder: s.placeholder,
          label: s.label,
          ...(s.suffix ? { suffix: s.suffix } : {}),
        })),
      partners: partnerRows
        .filter((s) => s.programmeSlug === p.slug)
        .map((s) => ({ name: s.name, url: s.url })),
      photo: p.photo,
      draft: p.draft,
      published: p.published,
    })),
    events: eventRows.map((e): MinistryEvent => ({
      id: e.id,
      title: e.title,
      tag: e.tag,
      date: iso(e.startsAt),
      place: e.place,
      summary: e.summary,
      details: e.details,
      photo: e.photo,
      featured: e.featured,
      capacity: e.capacity,
      published: e.published,
      going: goingOf(e.id),
      rsvps: rsvpRows
        .filter((r) => r.eventId === e.id)
        .map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          guests: r.guests,
          at: ago(r.createdAt),
        })),
    })),
    albums: albums.map((a) => ({ id: a.id, title: a.title, photo: a.photo, date: a.date })),
    gallery: galleryRows
      .filter((g) => okPhoto(g.photo))
      .map((g) => ({
        id: g.id,
        photo: g.photo,
        caption: g.caption,
        album: g.albumId,
        crop: g.crop,
        childConsent: g.consent,
        hidden: g.hidden,
      })),
    prayers: prayerRows.map((p): Prayer => ({
      id: p.id,
      name: p.anonymous || !p.name ? "Anonymous" : p.name,
      category: p.category,
      text: p.text,
      at: ago(p.createdAt),
      prayed: p.prayedCount,
      status: p.private ? "private" : p.status,
      sample: p.isSample,
      anonymous: p.anonymous,
    })),
    words: words.map((w) => ({
      id: w.id,
      word: w.word,
      say: w.say,
      meaning: w.meaning,
      verse: w.verse,
      reference: w.reference,
      week: w.publishWeek ?? "",
      audio: w.audio ?? "",
    })),
    testimonies: testimonyRows.map((v) => ({
      id: v.id,
      speaker: v.speaker,
      topic: v.topic,
      title: v.title,
      transcript: v.transcript,
      seconds: v.seconds,
      photo: v.photo,
      audio: v.audio ?? "",
      consent: v.consent,
      published: v.published,
    })),
    leaders: leaders.map((l) => ({
      id: l.id,
      role: l.role,
      roleRw: l.roleRw,
      name: l.name,
      bio: l.bio,
      term: l.termLabel,
      termStart: l.termStart ?? "",
      termEnd: l.termEnd ?? "",
      photo: l.photo ?? "",
    })),
    giving: {
      tiers: settings.givingTiers,
      funds: fundRows.map((f) => f.name),
      breakdown: settings.givingBreakdown,
      donations: donationRows.map((d) => ({
        id: d.id,
        name: d.donorName || "Anonymous",
        email: d.donorEmail,
        amount: d.amountCents / 100,
        fund: d.fund,
        frequency: d.frequency === "monthly" ? "Monthly" : "One time",
        status: d.status,
        at: ago(d.createdAt),
        demo: d.isDemo,
      })),
    },
    members: memberRows.map((m) => {
      const paid = paidRows.find((c) => c.memberId === m.id && c.status === "paid");
      return {
        id: m.id,
        name: m.name,
        email: m.email ?? "",
        phone: m.phone ?? "",
        region: m.region,
        joined: m.joinedOn ?? "[DATE]",
        status: m.status,
        ministryRoles: m.ministryRoles,
        paid: Boolean(paid),
        paidBy: paid?.method ?? "",
        autopay: autopay.some((a) => a.memberId === m.id),
        demo: m.isDemo,
      };
    }),
    welfare: welfareRows.map(({ w, author }) => ({
      id: w.id,
      memberId: w.memberId,
      note: w.note,
      author: author ?? "",
      at: ago(w.createdAt),
    })),
    applications: applicationRows.map((a): Application => ({
      id: a.id,
      name: a.name,
      email: a.email,
      phone: a.phone ?? "",
      region: a.region ?? "",
      letter: a.letter,
      ministries: a.ministries,
      stage: stageOf[a.status],
      daysWaiting: daysWaiting(a.receivedAt),
      dueBy: dueBy(a.receivedAt).toISOString(),
      receivedAt: a.receivedAt.toISOString(),
    })),
    assemblies: assemblyRows.map((a) => ({
      id: a.id,
      title: a.title,
      kind: a.type === "emergency" ? "Emergency" : "Ordinary",
      date: iso(a.date),
      agenda: admin ? a.agenda : "",
      invitationsSentAt: admin ? iso(a.invitationsSentAt) : null,
      invitationsCount: admin ? a.invitationsCount : 0,
      minutes: admin ? (a.minutes ?? "") : "",
      attendance: admin ? a.attendance : null,
    })),
    messages: messageRows.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      topic: m.topic,
      subject: m.subject,
      text: m.text,
      at: ago(m.createdAt),
      status: m.status === "replied" ? "Replied" : m.status === "archived" ? "Archived" : "New",
    })),
    subscribers: subscriberRows.map((s) => ({
      id: s.id,
      email: s.email,
      at: ago(s.createdAt),
      confirmed: Boolean(s.confirmedAt),
    })),
    team: teamRows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      roles: teamRoles.filter((r) => r.userId === u.id).map((r) => r.role),
      disabled: u.disabled,
    })),
    media,
    translations,
  };

  return opts.lang === "rw" && !admin ? localize(content) : content;
}

/* ---------------------------------------------------------------------------- Kinyarwanda */

/**
 * Serves every translatable text in Kinyarwanda where a translation exists, English otherwise.
 * Admin content always stays in English (the translations are edited beside it).
 */
export function localize(c: Content): Content {
  const dict = c.translations;
  const tr = (s: string) => (s && dict[s] ? (dict[s] as string) : s);
  const trAll = (list: string[]) => list.map(tr);
  const media: Record<string, MediaInfo> = {};
  for (const [k, m] of Object.entries(c.media)) media[k] = { ...m, alt: m.altRw || m.alt };
  return {
    ...c,
    site: { ...c.site, gatheringTimes: tr(c.site.gatheringTimes), address: tr(c.site.address) },
    home: {
      ...c.home,
      eyebrow: tr(c.home.eyebrow),
      titleTop: tr(c.home.titleTop),
      titleGold: tr(c.home.titleGold),
      titleEnd: tr(c.home.titleEnd),
      text: tr(c.home.text),
      stats: c.home.stats.map((s) => ({ ...s, label: tr(s.label) })),
    },
    ministries: c.ministries.map((m) => ({
      ...m,
      purpose: trAll(m.purpose),
      activities: trAll(m.activities),
      meets: tr(m.meets),
    })),
    programmes: c.programmes.map((p) => ({
      ...p,
      summary: tr(p.summary),
      intro: trAll(p.intro),
      activities: trAll(p.activities),
      stats: p.stats.map((s) => ({ ...s, label: tr(s.label) })),
    })),
    events: c.events.map((e) => ({
      ...e,
      place: tr(e.place),
      summary: tr(e.summary),
      details: trAll(e.details),
    })),
    gallery: c.gallery.map((g) => ({ ...g, caption: tr(g.caption) })),
    words: c.words.map((w) => ({ ...w, verse: tr(w.verse) })),
    testimonies: c.testimonies.map((v) => ({
      ...v,
      topic: tr(v.topic),
      transcript: tr(v.transcript),
    })),
    leaders: c.leaders.map((l) => ({ ...l, bio: tr(l.bio) })),
    giving: {
      ...c.giving,
      tiers: c.giving.tiers.map((x) => ({ ...x, impact: tr(x.impact) })),
      breakdown: c.giving.breakdown.map((x) => ({ ...x, label: tr(x.label) })),
    },
    media,
  };
}

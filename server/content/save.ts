import { and, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";
import type { z } from "zod";
import type { ContentKey } from "@/content/types";
import type { Viewer } from "../auth";
import type { Db } from "../db";
import * as t from "../db/schema";
import { audit } from "../guard";
import { addLight } from "../lights";
import { assertAccess, canWrite, ForbiddenError, type Area } from "../rbac";
import { currentMonth } from "../time";
import * as s from "./schemas";
import type { Change } from "./schemas";

export class ValidationError extends Error {
  readonly status = 400;
}

function parse<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const r = schema.safeParse(value);
  if (!r.success) {
    const first = r.error.issues[0];
    throw new ValidationError(
      first ? `${first.path.join(".") || "value"}: ${first.message}` : "Invalid data",
    );
  }
  return r.data;
}

const list = (change: Change) => {
  if (change.kind !== "list") throw new ValidationError("Expected a list change");
  return change;
};
const object = (change: Change) => {
  if (change.kind !== "object") throw new ValidationError("Expected an object change");
  return change.value;
};
const now = () => new Date();
const softDelete = { deletedAt: sql`now()` };

interface Ctx {
  db: Db;
  viewer: Viewer;
  ip: string | null;
}

type Handler = (ctx: Ctx, change: Change) => Promise<Record<string, unknown>>;

/** Which area each key belongs to: the role check every save starts with. */
export const AREA_OF: Record<ContentKey, Area | null> = {
  site: "settings",
  home: "homepage",
  lights: "constellation",
  ministries: "ministries",
  programmes: "programmes",
  events: "events",
  albums: "gallery",
  gallery: "gallery",
  prayers: "prayers",
  words: "words",
  testimonies: "testimonies",
  leaders: "leadership",
  giving: "giving",
  members: null, // members or contributions: decided per change below
  welfare: "welfare",
  applications: null, // moved through moveApplication, never by a generic save
  assemblies: "assemblies",
  messages: "messages",
  subscribers: "newsletter",
  team: null, // Users & Roles has its own server functions
  media: null, // gallery or media: decided below
  translations: "translations",
};

const handlers: Partial<Record<ContentKey, Handler>> = {
  async site({ db }, change) {
    const v = parse(s.siteSchema, object(change));
    await db.update(t.siteSettings).set(v).where(eq(t.siteSettings.id, "site"));
    return { fields: Object.keys(v) };
  },

  async home({ db }, change) {
    const v = parse(s.homeSchema, object(change));
    const [current] = await db.select({ hero: t.siteSettings.hero }).from(t.siteSettings);
    await db
      .update(t.siteSettings)
      .set({
        hero: {
          ...(current?.hero ?? {}),
          eyebrow: v.eyebrow,
          titleTop: v.titleTop,
          titleGold: v.titleGold,
          titleEnd: v.titleEnd,
          text: v.text,
          stats: v.stats,
        },
      })
      .where(eq(t.siteSettings.id, "site"));
    await db
      .insert(t.heroMedia)
      .values({
        id: "hero",
        videoDesktop: v.videoDesktop,
        videoPhone: v.videoPhone,
        poster: v.poster,
        posterPhone: v.posterPhone,
      })
      .onConflictDoUpdate({
        target: t.heroMedia.id,
        set: {
          videoDesktop: v.videoDesktop,
          videoPhone: v.videoPhone,
          poster: v.poster,
          posterPhone: v.posterPhone,
        },
      });
    for (const [position, sec] of v.sections.entries()) {
      await db
        .insert(t.homepageSections)
        .values({ ...sec, position })
        .onConflictDoUpdate({
          target: t.homepageSections.id,
          set: { label: sec.label, visible: sec.visible, pattern: sec.pattern, position },
        });
    }
    return { sections: v.sections.map((x) => `${x.id}:${x.visible ? "on" : "off"}`) };
  },

  async lights({ db }, change) {
    const v = parse(s.lightsSchema, object(change));
    const [{ n } = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(t.lights);
    // Lights removed in the admin list are deleted; the counter keeps the number typed in.
    const keep = v.recent.map((r) => r.id);
    const recent = await db
      .select({ id: t.lights.id })
      .from(t.lights)
      .orderBy(sql`${t.lights.createdAt} desc`)
      .limit(20);
    const drop = recent.map((r) => r.id).filter((id) => !keep.includes(id));
    if (drop.length) await db.delete(t.lights).where(inArray(t.lights.id, drop));
    const remaining = n - drop.length;
    await db
      .update(t.siteSettings)
      .set({ lightSources: v.sources, lightsOffset: v.count - remaining })
      .where(eq(t.siteSettings.id, "site"));
    return { count: v.count, removed: drop.length };
  },

  async ministries({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.ministrySchema, x));
    for (const m of items) {
      await db
        .insert(t.ministries)
        .values(m)
        .onConflictDoUpdate({ target: t.ministries.id, set: { ...m, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.ministries).set(softDelete).where(inArray(t.ministries.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async programmes({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.programmeSchema, x));
    for (const p of items) {
      await db.transaction(async (tx) => {
        const row = {
          slug: p.slug,
          number: p.number,
          title: p.title,
          summary: p.summary,
          photo: p.photo,
          draft: p.draft,
          published: p.published,
        };
        await tx
          .insert(t.programmes)
          .values(row)
          .onConflictDoUpdate({ target: t.programmes.slug, set: { ...row, deletedAt: null } });
        await tx.delete(t.programmeSections).where(eq(t.programmeSections.programmeSlug, p.slug));
        const sections = [
          ...p.intro
            .filter(Boolean)
            .map((text, position) => ({ kind: "intro" as const, text, position })),
          ...p.activities
            .filter(Boolean)
            .map((text, position) => ({ kind: "activity" as const, text, position })),
        ];
        if (sections.length)
          await tx
            .insert(t.programmeSections)
            .values(sections.map((x) => ({ ...x, programmeSlug: p.slug })));
        await tx.delete(t.programmeStats).where(eq(t.programmeStats.programmeSlug, p.slug));
        if (p.stats.length)
          await tx.insert(t.programmeStats).values(
            p.stats.map((st, position) => ({
              programmeSlug: p.slug,
              key: st.id,
              value: st.value,
              suffix: st.suffix ?? null,
              placeholder: st.placeholder,
              label: st.label,
              position,
            })),
          );
        await tx.delete(t.programmePartners).where(eq(t.programmePartners.programmeSlug, p.slug));
        if (p.partners.length)
          await tx
            .insert(t.programmePartners)
            .values(p.partners.map((x, position) => ({ ...x, programmeSlug: p.slug, position })));
      });
    }
    if (c.remove.length)
      await db.update(t.programmes).set(softDelete).where(inArray(t.programmes.slug, c.remove));
    return { saved: items.map((i) => i.slug), removed: c.remove };
  },

  async events({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.eventSchema, x));
    for (const e of items) {
      const row = {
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
      };
      await db
        .insert(t.events)
        .values(row)
        .onConflictDoUpdate({ target: t.events.id, set: { ...row, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.events).set(softDelete).where(inArray(t.events.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async albums({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.albumSchema, x));
    for (const a of items)
      await db
        .insert(t.galleryAlbums)
        .values(a)
        .onConflictDoUpdate({ target: t.galleryAlbums.id, set: { ...a, deletedAt: null } });
    if (c.remove.length)
      await db.update(t.galleryAlbums).set(softDelete).where(inArray(t.galleryAlbums.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async gallery({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.galleryItemSchema, x));
    const slugs = items.map((i) => i.photo);
    const assets = slugs.length
      ? await db.select().from(t.mediaAssets).where(inArray(t.mediaAssets.slug, slugs))
      : [];
    for (const g of items) {
      const asset = assets.find((a) => a.slug === g.photo);
      if (!asset) throw new ValidationError(`Unknown photo: ${g.photo}`);
      if (!g.hidden && asset.showsMinors && !asset.childConsent)
        throw new ValidationError(
          "This photo shows a child. Record the parent's or guardian's written consent on the photo before showing it.",
        );
      const row = {
        id: g.id,
        photo: g.photo,
        caption: g.caption,
        albumId: g.album,
        crop: g.crop,
        consent: g.childConsent,
        hidden: g.hidden,
      };
      await db
        .insert(t.galleryItems)
        .values(row)
        .onConflictDoUpdate({ target: t.galleryItems.id, set: { ...row, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.galleryItems).set(softDelete).where(inArray(t.galleryItems.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async prayers({ db, viewer }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.prayerSchema, x));
    const ids = items.map((i) => i.id);
    const existing = ids.length
      ? await db.select().from(t.prayers).where(inArray(t.prayers.id, ids))
      : [];
    let approved = 0;
    for (const p of items) {
      const row = existing.find((e) => e.id === p.id);
      if (!row)
        throw new ValidationError("Prayers are posted from the Prayer Wall, not created here.");
      // Private prayers are the prayer team's alone, and stay private.
      if (row.private) {
        assertAccess(viewer.roles, "privatePrayers", "write");
        await db.update(t.prayers).set({ text: p.text }).where(eq(t.prayers.id, p.id));
        continue;
      }
      if (p.status === "private")
        throw new ValidationError("A public request cannot be made private.");
      const becomesPublic =
        row.status === "pending" && (p.status === "public" || p.status === "answered");
      await db
        .update(t.prayers)
        .set({
          text: p.text,
          status: p.status,
          ...(becomesPublic ? { approvedAt: now() } : {}),
        })
        .where(eq(t.prayers.id, p.id));
      if (becomesPublic && !row.approvedAt) {
        await addLight(db, "prayer", p.id);
        approved++;
      }
    }
    if (c.remove.length)
      await db.update(t.prayers).set(softDelete).where(inArray(t.prayers.id, c.remove));
    return { saved: ids, approved, removed: c.remove };
  },

  async words({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.wordSchema, x));
    for (const w of items) {
      const row = {
        id: w.id,
        word: w.word,
        say: w.say,
        meaning: w.meaning,
        verse: w.verse,
        reference: w.reference,
        publishWeek: w.week || null,
        audio: w.audio || null,
      };
      await db
        .insert(t.wordsOfWeek)
        .values(row)
        .onConflictDoUpdate({ target: t.wordsOfWeek.id, set: { ...row, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.wordsOfWeek).set(softDelete).where(inArray(t.wordsOfWeek.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async testimonies({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.testimonySchema, x));
    for (const v of items) {
      if (v.published && !v.consent)
        throw new ValidationError(
          "Confirm the speaker's written consent first, or save it unpublished.",
        );
      const row = { ...v, audio: v.audio || null };
      await db
        .insert(t.testimonies)
        .values(row)
        .onConflictDoUpdate({ target: t.testimonies.id, set: { ...row, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.testimonies).set(softDelete).where(inArray(t.testimonies.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async leaders({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.leaderSchema, x));
    for (const l of items) {
      const row = {
        id: l.id,
        role: l.role,
        roleRw: l.roleRw,
        name: l.name,
        bio: l.bio,
        termLabel: l.term,
        termStart: l.termStart || null,
        termEnd: l.termEnd || null,
        photo: l.photo || null,
      };
      await db
        .insert(t.leadership)
        .values(row)
        .onConflictDoUpdate({ target: t.leadership.id, set: { ...row, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.leadership).set(softDelete).where(inArray(t.leadership.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async giving({ db }, change) {
    const v = parse(s.givingSchema, object(change));
    await db
      .update(t.siteSettings)
      .set({ givingTiers: v.tiers, givingBreakdown: v.breakdown })
      .where(eq(t.siteSettings.id, "site"));
    for (const [position, name] of v.funds.entries()) {
      await db
        .insert(t.funds)
        .values({ name, position, active: true })
        .onConflictDoUpdate({ target: t.funds.name, set: { position, active: true } });
    }
    await db.update(t.funds).set({ active: false }).where(notInArray(t.funds.name, v.funds));
    return { tiers: v.tiers.length, funds: v.funds };
  },

  async members({ db, viewer }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.memberSchema, x));
    const month = currentMonth();
    const ids = items.map((i) => i.id);
    const existing = ids.length
      ? await db.select().from(t.members).where(inArray(t.members.id, ids))
      : [];
    const paidNow = ids.length
      ? await db
          .select()
          .from(t.contributions)
          .where(and(inArray(t.contributions.memberId, ids), eq(t.contributions.month, month)))
      : [];
    for (const m of items) {
      const row = existing.find((e) => e.id === m.id);
      const profile = {
        name: m.name,
        email: m.email || null,
        phone: m.phone || null,
        region: m.region,
        joinedOn: /^\d{4}-\d{2}-\d{2}$/.test(m.joined) ? m.joined : null,
        status: m.status,
        ministryRoles: m.ministryRoles,
      };
      const profileChanged =
        !row ||
        row.name !== profile.name ||
        (row.email ?? null) !== profile.email ||
        (row.phone ?? null) !== profile.phone ||
        row.region !== profile.region ||
        (row.joinedOn ?? null) !== profile.joinedOn ||
        row.status !== profile.status ||
        JSON.stringify(row.ministryRoles) !== JSON.stringify(profile.ministryRoles);
      const wasPaid = paidNow.some((p) => p.memberId === m.id && p.status === "paid");
      if (profileChanged) {
        assertAccess(viewer.roles, "members", "write");
        await db
          .insert(t.members)
          .values({ id: m.id, ...profile })
          .onConflictDoUpdate({ target: t.members.id, set: { ...profile, deletedAt: null } });
      }
      if (m.paid !== wasPaid) {
        assertAccess(viewer.roles, "contributions", "write");
        if (m.paid)
          await db
            .insert(t.contributions)
            .values({
              memberId: m.id,
              month,
              method: "manual",
              status: "paid",
              recordedBy: viewer.id,
            })
            .onConflictDoUpdate({
              target: [t.contributions.memberId, t.contributions.month],
              set: { status: "paid", method: "manual", recordedBy: viewer.id },
            });
        else
          await db
            .update(t.contributions)
            .set({ status: "late", recordedBy: viewer.id })
            .where(and(eq(t.contributions.memberId, m.id), eq(t.contributions.month, month)));
      }
    }
    if (c.remove.length) {
      assertAccess(viewer.roles, "members", "write");
      await db.update(t.members).set(softDelete).where(inArray(t.members.id, c.remove));
    }
    return { saved: ids, removed: c.remove };
  },

  async welfare({ db, viewer }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.welfareSchema, x));
    for (const w of items)
      await db
        .insert(t.welfareNotes)
        .values({ ...w, authorId: viewer.id })
        .onConflictDoUpdate({ target: t.welfareNotes.id, set: { note: w.note } });
    if (c.remove.length)
      await db.update(t.welfareNotes).set(softDelete).where(inArray(t.welfareNotes.id, c.remove));
    // Never log the note itself: it is pastoral and confidential.
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async assemblies({ db }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.assemblySchema, x));
    for (const a of items) {
      const row = {
        id: a.id,
        title: a.title,
        type: a.kind === "Emergency" ? ("emergency" as const) : ("ordinary" as const),
        date: a.date ? new Date(a.date) : null,
        agenda: a.agenda,
        minutes: a.minutes || null,
        attendance: a.attendance,
      };
      await db
        .insert(t.assemblies)
        .values(row)
        .onConflictDoUpdate({ target: t.assemblies.id, set: { ...row, deletedAt: null } });
    }
    if (c.remove.length)
      await db.update(t.assemblies).set(softDelete).where(inArray(t.assemblies.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async messages({ db, viewer }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.messageSchema, x));
    for (const m of items) {
      const status =
        m.status === "Replied" ? "replied" : m.status === "Archived" ? "archived" : "new";
      await db
        .update(t.contactMessages)
        .set({
          status,
          ...(status === "replied" ? { repliedAt: now(), repliedBy: viewer.id } : {}),
        })
        .where(eq(t.contactMessages.id, m.id));
    }
    if (c.remove.length)
      await db
        .update(t.contactMessages)
        .set(softDelete)
        .where(inArray(t.contactMessages.id, c.remove));
    return { saved: items.map((i) => i.id), removed: c.remove };
  },

  async subscribers({ db }, change) {
    const c = list(change);
    if (c.remove.length)
      await db
        .update(t.newsletterSubscribers)
        .set({ unsubscribedAt: now() })
        .where(inArray(t.newsletterSubscribers.id, c.remove));
    return { removed: c.remove.length };
  },

  async media({ db, viewer }, change) {
    const c = list(change);
    if (!canWrite(viewer.roles, "media") && !canWrite(viewer.roles, "gallery"))
      throw new ForbiddenError("media", "write");
    const items = c.upsert.map((x) => parse(s.mediaSchema, x));
    for (const m of items) {
      await db
        .update(t.mediaAssets)
        .set({
          altEn: m.alt,
          altRw: m.altRw,
          credit: m.credit,
          sourceUrl: m.sourceUrl,
          licence: m.licence,
          showsMinors: m.showsMinors,
          childConsent: m.childConsent,
        })
        .where(eq(t.mediaAssets.slug, m.slug));
      // Taking consent away hides the photo everywhere in the gallery at once.
      if (m.showsMinors && !m.childConsent)
        await db
          .update(t.galleryItems)
          .set({ hidden: true })
          .where(eq(t.galleryItems.photo, m.slug));
    }
    if (c.remove.length)
      await db
        .update(t.mediaAssets)
        .set(softDelete)
        .where(and(inArray(t.mediaAssets.slug, c.remove), isNull(t.mediaAssets.deletedAt)));
    return { saved: items.map((i) => i.slug), removed: c.remove };
  },

  async translations({ db, viewer }, change) {
    const c = list(change);
    const items = c.upsert.map((x) => parse(s.translationSchema, x));
    let saved = 0;
    for (const { en, rw } of items) {
      if (!rw) {
        await db.delete(t.translations).where(eq(t.translations.en, en));
        continue;
      }
      await db
        .insert(t.translations)
        .values({ en, rw, updatedBy: viewer.email })
        .onConflictDoUpdate({ target: t.translations.en, set: { rw, updatedBy: viewer.email } });
      saved++;
    }
    if (c.remove.length)
      await db.delete(t.translations).where(inArray(t.translations.en, c.remove));
    return { saved, removed: c.remove.length };
  },
};

/** Applies one admin change after checking the role and validating every record. */
export async function saveChange(ctx: Ctx, key: ContentKey, change: Change) {
  const handler = handlers[key];
  if (!handler) throw new ForbiddenError("settings", "write");
  const area = AREA_OF[key];
  if (area) assertAccess(ctx.viewer.roles, area, "write");
  else if (key === "members") {
    if (!canWrite(ctx.viewer.roles, "members") && !canWrite(ctx.viewer.roles, "contributions"))
      throw new ForbiddenError("members", "write");
  }
  const detail = await handler(ctx, change);
  await audit(ctx.db, ctx.viewer, "update", key, null, detail, ctx.ip);
  return detail;
}

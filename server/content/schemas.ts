/**
 * zod schemas for every record the admin can save. Each server write is parsed with these first:
 * unknown keys are dropped, lengths are capped, and types are exact.
 */
import { z } from "zod";

const id = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[\w-]+$/, "Invalid id");
const short = z.string().max(200);
const medium = z.string().max(2000);
const long = z.string().max(20000);
const lines = z.array(z.string().max(2000)).max(60);
const slug = z.string().max(120);
const isoOrNull = z
  .string()
  .max(40)
  .nullable()
  .refine((v) => v === null || v === "" || !Number.isNaN(Date.parse(v)), "Invalid date")
  .transform((v) => (v ? v : null));
const dateOrEmpty = z
  .string()
  .max(10)
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use YYYY-MM-DD");
const url = z
  .string()
  .max(500)
  .refine((v) => v === "" || /^https:\/\//.test(v), "Links must start with https://");

export const stat = z.object({
  id: z.string().max(60),
  value: z.number().int().min(0).max(10_000_000).nullable(),
  suffix: z.string().max(8).optional(),
  placeholder: z.string().max(40),
  label: short,
});

export const siteSchema = z.object({
  address: short,
  email: short,
  phone: short,
  gatheringTimes: short,
  facebook: url,
  instagram: url,
  youtube: url,
  whatsapp: url,
  loaderEnabled: z.boolean(),
  defaultTheme: z.enum(["system", "light", "dark"]),
});

const mediaPath = z
  .string()
  .max(300)
  .refine((v) => /^\/(media|files|images)\/[\w./-]+$/.test(v), "Choose an uploaded file");

export const homeSchema = z.object({
  eyebrow: short,
  titleTop: short,
  titleGold: short,
  titleEnd: short,
  text: medium,
  videoDesktop: mediaPath,
  videoPhone: mediaPath,
  poster: mediaPath,
  posterPhone: mediaPath,
  stats: z.array(stat).max(6),
  sections: z
    .array(
      z.object({
        id: z.enum([
          "scripture",
          "who",
          "what",
          "programmes",
          "voices",
          "worship",
          "word",
          "lights",
          "events",
          "give",
        ]),
        label: short,
        visible: z.boolean(),
        pattern: z.enum(["none", "rosette", "rising", "cross", "imigongo", "constellation"]),
      }),
    )
    .max(20),
});

export const lightsSchema = z.object({
  count: z.number().int().min(0).max(100_000_000),
  sources: z.object({
    prayer: z.boolean(),
    gift: z.boolean(),
    member: z.boolean(),
    rsvp: z.boolean(),
  }),
  recent: z
    .array(z.object({ id: z.string().max(80), source: z.string().max(20), at: z.string().max(40) }))
    .max(50),
});

export const ministrySchema = z.object({
  id,
  title: short,
  titleRw: short,
  purpose: lines,
  activities: lines,
  meets: short,
  contact: short,
  photo: slug,
  published: z.boolean(),
});

export const programmeSchema = z.object({
  slug: id,
  number: z.string().max(4),
  title: short,
  summary: medium,
  intro: lines,
  activities: lines,
  stats: z.array(stat).max(8),
  partners: z
    .array(z.object({ name: short, url }))
    .max(20)
    .default([]),
  photo: slug,
  draft: z.boolean(),
  published: z.boolean(),
});

export const eventSchema = z.object({
  id,
  title: short,
  tag: z.enum(["Worship", "Outreach", "Youth", "Programmes", "Assembly"]),
  date: isoOrNull,
  place: short,
  summary: medium,
  details: lines,
  photo: slug,
  featured: z.boolean(),
  capacity: z.number().int().min(1).max(100_000).nullable().default(null),
  published: z.boolean().default(true),
});

export const albumSchema = z.object({ id, title: short, photo: slug, date: short });

export const galleryItemSchema = z.object({
  id,
  photo: slug,
  caption: short,
  album: z.string().max(80),
  crop: z.enum(["arch", "pill", "circle", "card"]),
  childConsent: z.boolean(),
  hidden: z.boolean(),
});

export const prayerSchema = z.object({
  id,
  text: z.string().trim().min(1).max(1200),
  status: z.enum(["pending", "public", "private", "answered", "hidden"]),
});

export const wordSchema = z.object({
  id,
  word: short,
  say: short,
  meaning: short,
  verse: medium,
  reference: short,
  week: dateOrEmpty,
  audio: slug.default(""),
});

export const testimonySchema = z.object({
  id,
  speaker: short,
  topic: short,
  title: short,
  transcript: long,
  seconds: z.number().int().min(0).max(36000),
  photo: slug,
  audio: slug.default(""),
  consent: z.boolean(),
  published: z.boolean(),
});

export const leaderSchema = z.object({
  id,
  role: short,
  roleRw: short,
  name: short,
  bio: medium,
  term: short,
  termStart: dateOrEmpty.default(""),
  termEnd: dateOrEmpty.default(""),
  photo: short.default(""),
});

export const givingSchema = z.object({
  tiers: z
    .array(z.object({ amount: z.number().int().min(1).max(100_000), impact: short }))
    .min(1)
    .max(6),
  funds: z.array(z.string().trim().min(1).max(80)).min(1).max(20),
  breakdown: z
    .array(z.object({ label: short, percent: z.number().min(0).max(100).nullable() }))
    .max(10),
});

export const memberSchema = z.object({
  id,
  name: z.string().trim().min(1).max(200),
  email: z.union([z.literal(""), z.string().email().max(200)]),
  phone: z.string().max(40),
  region: short,
  joined: z.string().max(20),
  status: z.enum(["active", "inactive", "suspended"]),
  ministryRoles: z.array(z.string().max(80)).max(20),
  paid: z.boolean(),
});

export const welfareSchema = z.object({
  id,
  memberId: id,
  note: z.string().trim().min(1).max(5000),
});

export const assemblySchema = z.object({
  id,
  title: short,
  kind: z.enum(["Ordinary", "Emergency"]),
  date: isoOrNull,
  agenda: long,
  minutes: slug.default(""),
  attendance: z.number().int().min(0).max(100_000).nullable().default(null),
});

export const messageSchema = z.object({
  id,
  status: z.enum(["New", "Replied", "Archived"]),
});

export const subscriberSchema = z.object({ id });

export const mediaSchema = z.object({
  slug: z.string().min(1).max(120),
  alt: z.string().max(400),
  altRw: z.string().max(400),
  credit: short,
  sourceUrl: z.string().max(500),
  licence: short,
  showsMinors: z.boolean(),
  childConsent: z.boolean(),
});

export const translationSchema = z.object({
  en: z.string().trim().min(1).max(2000),
  rw: z.string().trim().max(4000),
});

/** One change from the admin: a whole settings object, or record upserts and removals. */
export const changeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("object"), value: z.unknown() }),
  z.object({
    kind: z.literal("list"),
    upsert: z.array(z.unknown()).max(500),
    remove: z.array(z.string().max(120)).max(500),
  }),
]);
export type Change = z.infer<typeof changeSchema>;

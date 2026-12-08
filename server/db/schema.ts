/**
 * The whole database of Abanaziri Ministry. Self-managed PostgreSQL 16 through Drizzle ORM
 * (owner decision, Dec 2026: Lovable does not manage this schema).
 *
 * Change a table here, then run `npm run db:generate` to write a migration and `npm run db:migrate`
 * to apply it. Never edit a migration that has already been applied somewhere.
 *
 * Kinyarwanda: content tables store the English text; `translations` holds the Kinyarwanda for each
 * English string (the same dictionary the admin Translations screen edits), so every text field of
 * every table is bilingual and a missing translation falls back to English.
 */
import {
  bigserial,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const deletedAt = () => timestamp("deleted_at", { withTimezone: true });
const stamps = () => ({ createdAt: createdAt(), updatedAt: updatedAt() });
/** Demo rows from the prototype stay in the database, clearly marked, until the ministry deletes them. */
const isDemo = () => boolean("is_demo").notNull().default(false);
const position = () => integer("position").notNull().default(0);

/* ------------------------------------------------------------------------------------------------
 * Users & access (Better Auth tables + roles)
 * ---------------------------------------------------------------------------------------------- */

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** A disabled account cannot sign in; its history stays. */
  disabled: boolean("disabled").notNull().default(false),
  ...stamps(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ...stamps(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: id(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    ...stamps(),
  },
  (t) => [index("accounts_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: id(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ...stamps(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

export const roleKey = pgEnum("role_key", [
  "legal_representative",
  "deputy_representative",
  "secretary",
  "treasurer",
  "prayer_leader",
  "advisor",
  "media_editor",
]);

export const roles = pgTable("roles", {
  key: roleKey("key").primaryKey(),
  label: text("label").notNull(),
  description: text("description").notNull(),
});

export const userRoles = pgTable(
  "user_roles",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: roleKey("role")
      .notNull()
      .references(() => roles.key),
    grantedBy: text("granted_by"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);

/** Failed sign-ins per email, for lockout with backoff. */
export const loginAttempts = pgTable("login_attempts", {
  email: text("email").primaryKey(),
  failures: integer("failures").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastFailedAt: timestamp("last_failed_at", { withTimezone: true }),
});

/* ------------------------------------------------------------------------------------------------
 * Members
 * ---------------------------------------------------------------------------------------------- */

export const memberStatus = pgEnum("member_status", ["active", "inactive", "suspended"]);

export const members = pgTable(
  "members",
  {
    id: id(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    region: text("region").notNull().default("Queensland"),
    /** The day the General Assembly or committee accepted them. Null while "[DATE]" is unknown. */
    joinedOn: date("joined_on"),
    ministryRoles: jsonb("ministry_roles").$type<string[]>().notNull().default([]),
    status: memberStatus("status").notNull().default("active"),
    stripeCustomerId: text("stripe_customer_id"),
    isDemo: isDemo(),
    ...stamps(),
    deletedAt: deletedAt(),
  },
  (t) => [index("members_email_idx").on(t.email)],
);

export const applicationStatus = pgEnum("application_status", [
  "new",
  "under_review",
  "approved",
  "declined",
]);

export const membershipApplications = pgTable("membership_applications", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  region: text("region"),
  /** The letter of request the constitution asks for. */
  letter: text("letter").notNull(),
  ministries: jsonb("ministries").$type<string[]>().notNull().default([]),
  acceptsConstitution: boolean("accepts_constitution").notNull().default(false),
  status: applicationStatus("status").notNull().default("new"),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  decidedBy: text("decided_by").references(() => users.id, { onDelete: "set null" }),
  memberId: text("member_id").references(() => members.id, { onDelete: "set null" }),
  isDemo: isDemo(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const contributionStatus = pgEnum("contribution_status", ["paid", "late"]);
export const contributionMethod = pgEnum("contribution_method", [
  "stripe",
  "cash",
  "bank_transfer",
  "manual",
]);

/** One row per member per month: the $20 monthly contribution. */
export const contributions = pgTable(
  "contributions",
  {
    id: id(),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    /** YYYY-MM */
    month: text("month").notNull(),
    amountCents: integer("amount_cents").notNull().default(2000),
    method: contributionMethod("method").notNull().default("manual"),
    status: contributionStatus("status").notNull().default("paid"),
    stripeInvoiceId: text("stripe_invoice_id").unique(),
    recordedBy: text("recorded_by").references(() => users.id, { onDelete: "set null" }),
    isDemo: isDemo(),
    ...stamps(),
  },
  (t) => [uniqueIndex("contributions_member_month_idx").on(t.memberId, t.month)],
);

/** Pastoral notes. Readable ONLY by the deputy and the legal representative (enforced in rbac). */
export const welfareNotes = pgTable("welfare_notes", {
  id: id(),
  memberId: text("member_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  note: text("note").notNull(),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  ...stamps(),
  deletedAt: deletedAt(),
});

/* ------------------------------------------------------------------------------------------------
 * Content
 * ---------------------------------------------------------------------------------------------- */

export interface StatJson {
  id: string;
  value: number | null;
  suffix?: string | undefined;
  placeholder: string;
  label: string;
}

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("site"),
  address: text("address").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  gatheringTimes: text("gathering_times").notNull(),
  facebook: text("facebook").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  youtube: text("youtube").notNull().default(""),
  whatsapp: text("whatsapp").notNull().default(""),
  loaderEnabled: boolean("loader_enabled").notNull().default(true),
  defaultTheme: text("default_theme")
    .$type<"system" | "light" | "dark">()
    .notNull()
    .default("system"),
  /** Lights counted before the database existed; the counter shows this plus COUNT(lights). */
  lightsOffset: integer("lights_offset").notNull().default(0),
  lightSources: jsonb("light_sources")
    .$type<{ prayer: boolean; gift: boolean; member: boolean; rsvp: boolean }>()
    .notNull(),
  /** Home hero words and numbers. */
  hero: jsonb("hero")
    .$type<{
      eyebrow: string;
      titleTop: string;
      titleGold: string;
      titleEnd: string;
      text: string;
      stats: StatJson[];
    }>()
    .notNull(),
  givingTiers: jsonb("giving_tiers").$type<{ amount: number; impact: string }[]>().notNull(),
  givingBreakdown: jsonb("giving_breakdown")
    .$type<{ label: string; percent: number | null }[]>()
    .notNull(),
  ...stamps(),
});

export const homepageSections = pgTable("homepage_sections", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  position: position(),
  visible: boolean("visible").notNull().default(true),
  /** rosette | rising | cross | imigongo | constellation | none */
  pattern: text("pattern").notNull().default("none"),
  content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
  ...stamps(),
});

export const heroMedia = pgTable("hero_media", {
  id: text("id").primaryKey().default("hero"),
  videoDesktop: text("video_desktop").notNull(),
  videoPhone: text("video_phone").notNull(),
  poster: text("poster").notNull(),
  posterPhone: text("poster_phone"),
  ...stamps(),
});

export const mediaKind = pgEnum("media_kind", ["image", "audio", "video", "document"]);

/** Every picture, recording, film and document the site uses. `slug` is how content refers to it. */
export const mediaAssets = pgTable(
  "media_assets",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    kind: mediaKind("kind").notNull().default("image"),
    /** Public URL path (e.g. /images/... or /files/<key>). Private files have no public URL. */
    url: text("url").notNull(),
    /** A smaller rendition for srcset, when there is one. */
    urlSmall: text("url_small"),
    storageKey: text("storage_key"),
    mime: text("mime"),
    bytes: integer("bytes"),
    width: integer("width"),
    height: integer("height"),
    section: text("section").notNull().default("uploads"),
    altEn: text("alt_en").notNull().default(""),
    altRw: text("alt_rw").notNull().default(""),
    credit: text("credit").notNull().default(""),
    sourceUrl: text("source_url").notNull().default(""),
    licence: text("licence").notNull().default(""),
    /** The picture shows someone under 18. */
    showsMinors: boolean("shows_minors").notNull().default(false),
    /** Written consent from a parent or guardian is on file. Required to publish photos of minors. */
    childConsent: boolean("child_consent").notNull().default(false),
    private: boolean("private").notNull().default(false),
    /** Audio: 120 normalised peaks for the arc waveform, and the length. */
    peaks: jsonb("peaks").$type<number[]>(),
    durationSec: integer("duration_sec"),
    uploadedBy: text("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    ...stamps(),
    deletedAt: deletedAt(),
  },
  (t) => [index("media_assets_kind_idx").on(t.kind)],
);

export const ministries = pgTable("ministries", {
  id: id(),
  title: text("title").notNull(),
  titleRw: text("title_rw").notNull().default(""),
  purpose: jsonb("purpose").$type<string[]>().notNull().default([]),
  activities: jsonb("activities").$type<string[]>().notNull().default([]),
  meets: text("meets").notNull().default(""),
  contact: text("contact").notNull().default(""),
  photo: text("photo").notNull(),
  published: boolean("published").notNull().default(true),
  position: position(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const programmes = pgTable("programmes", {
  slug: text("slug").primaryKey(),
  number: text("number").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  photo: text("photo").notNull(),
  draft: boolean("draft").notNull().default(true),
  published: boolean("published").notNull().default(true),
  position: position(),
  ...stamps(),
  deletedAt: deletedAt(),
});

/** The paragraphs ("intro") and the "what we do" list of each programme, in order. */
export const programmeSections = pgTable(
  "programme_sections",
  {
    id: id(),
    programmeSlug: text("programme_slug")
      .notNull()
      .references(() => programmes.slug, { onDelete: "cascade", onUpdate: "cascade" }),
    kind: text("kind").$type<"intro" | "activity">().notNull(),
    text: text("text").notNull(),
    position: position(),
  },
  (t) => [index("programme_sections_slug_idx").on(t.programmeSlug)],
);

export const programmeStats = pgTable(
  "programme_stats",
  {
    id: id(),
    programmeSlug: text("programme_slug")
      .notNull()
      .references(() => programmes.slug, { onDelete: "cascade", onUpdate: "cascade" }),
    key: text("key").notNull(),
    value: integer("value"),
    suffix: text("suffix"),
    placeholder: text("placeholder").notNull(),
    label: text("label").notNull(),
    position: position(),
  },
  (t) => [uniqueIndex("programme_stats_key_idx").on(t.programmeSlug, t.key)],
);

export const programmePartners = pgTable("programme_partners", {
  id: id(),
  programmeSlug: text("programme_slug")
    .notNull()
    .references(() => programmes.slug, { onDelete: "cascade", onUpdate: "cascade" }),
  name: text("name").notNull(),
  url: text("url").notNull().default(""),
  logo: text("logo"),
  position: position(),
});

export const eventTag = pgEnum("event_tag", [
  "Worship",
  "Outreach",
  "Youth",
  "Programmes",
  "Assembly",
]);

export const events = pgTable("events", {
  id: id(),
  title: text("title").notNull(),
  tag: eventTag("tag").notNull().default("Worship"),
  /** Null until the ministry confirms the date. */
  startsAt: timestamp("starts_at", { withTimezone: true }),
  place: text("place").notNull(),
  summary: text("summary").notNull(),
  details: jsonb("details").$type<string[]>().notNull().default([]),
  photo: text("photo").notNull(),
  featured: boolean("featured").notNull().default(false),
  /** Seats, counting guests. Null means no limit. */
  capacity: integer("capacity"),
  published: boolean("published").notNull().default(true),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const rsvps = pgTable(
  "rsvps",
  {
    id: id(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    guests: integer("guests").notNull().default(1),
    status: text("status").$type<"confirmed" | "cancelled">().notNull().default("confirmed"),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    isDemo: isDemo(),
    createdAt: createdAt(),
  },
  (t) => [index("rsvps_event_idx").on(t.eventId)],
);

export const galleryAlbums = pgTable("gallery_albums", {
  id: id(),
  title: text("title").notNull(),
  photo: text("photo").notNull(),
  date: text("date").notNull().default(""),
  position: position(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const galleryItems = pgTable("gallery_items", {
  id: id(),
  photo: text("photo").notNull(),
  caption: text("caption").notNull().default(""),
  albumId: text("album_id").notNull(),
  crop: text("crop").$type<"arch" | "pill" | "circle" | "card">().notNull().default("card"),
  /** Consent from everyone shown (and a parent or guardian for minors) is on file. */
  consent: boolean("consent").notNull().default(false),
  hidden: boolean("hidden").notNull().default(false),
  position: position(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const testimonies = pgTable("testimonies", {
  id: id(),
  speaker: text("speaker").notNull(),
  topic: text("topic").notNull(),
  title: text("title").notNull(),
  transcript: text("transcript").notNull(),
  seconds: integer("seconds").notNull().default(0),
  photo: text("photo").notNull(),
  /** media_assets.slug of the recording. */
  audio: text("audio"),
  consent: boolean("consent").notNull().default(false),
  published: boolean("published").notNull().default(false),
  position: position(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const wordsOfWeek = pgTable("words_of_week", {
  id: id(),
  word: text("word").notNull(),
  say: text("say").notNull(),
  meaning: text("meaning").notNull(),
  verse: text("verse").notNull(),
  reference: text("reference").notNull(),
  /** Monday of the week it is shown, or null when unscheduled. */
  publishWeek: date("publish_week"),
  /** media_assets.slug of the pronunciation recording. */
  audio: text("audio"),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const leadership = pgTable("leadership", {
  id: id(),
  role: text("role").notNull(),
  roleRw: text("role_rw").notNull().default(""),
  name: text("name").notNull(),
  bio: text("bio").notNull().default(""),
  termStart: date("term_start"),
  termEnd: date("term_end"),
  /** Shown while the dates are unknown, e.g. "[TERM DATES]". */
  termLabel: text("term_label").notNull().default(""),
  photo: text("photo"),
  position: position(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const assemblyType = pgEnum("assembly_type", ["ordinary", "emergency"]);

export const assemblies = pgTable("assemblies", {
  id: id(),
  title: text("title").notNull(),
  type: assemblyType("type").notNull().default("ordinary"),
  date: timestamp("date", { withTimezone: true }),
  agenda: text("agenda").notNull().default(""),
  invitationsSentAt: timestamp("invitations_sent_at", { withTimezone: true }),
  invitationsCount: integer("invitations_count").notNull().default(0),
  /** media_assets.slug of the minutes (a private document). */
  minutes: text("minutes"),
  attendance: integer("attendance"),
  ...stamps(),
  deletedAt: deletedAt(),
});

/* ------------------------------------------------------------------------------------------------
 * Engagement
 * ---------------------------------------------------------------------------------------------- */

export const prayerStatus = pgEnum("prayer_status", ["pending", "public", "answered", "hidden"]);

export const prayers = pgTable(
  "prayers",
  {
    id: id(),
    text: text("text").notNull(),
    name: text("name").notNull().default(""),
    anonymous: boolean("anonymous").notNull().default(false),
    /** Private prayers are read only by the prayer leader and the legal representative. */
    private: boolean("private").notNull().default(false),
    category: text("category").notNull().default("Other"),
    status: prayerStatus("status").notNull().default("pending"),
    prayedCount: integer("prayed_count").notNull().default(0),
    /** Invented samples so the wall can be reviewed; labelled "Sample" on the page. */
    isSample: boolean("is_sample").notNull().default(false),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    ...stamps(),
    deletedAt: deletedAt(),
  },
  (t) => [index("prayers_status_idx").on(t.status, t.private)],
);

export const prayerPrays = pgTable(
  "prayer_prays",
  {
    prayerId: text("prayer_id")
      .notNull()
      .references(() => prayers.id, { onDelete: "cascade" }),
    /** SHA-256 of the visitor cookie: no personal data. */
    visitor: text("visitor").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.prayerId, t.visitor] })],
);

export const lightSource = pgEnum("light_source", [
  "prayer",
  "gift",
  "membership",
  "rsvp",
  "manual",
]);

export const lights = pgTable(
  "lights",
  {
    id: id(),
    source: lightSource("source").notNull(),
    refId: text("ref_id"),
    createdAt: createdAt(),
  },
  (t) => [index("lights_created_idx").on(t.createdAt)],
);

export const messageStatus = pgEnum("message_status", ["new", "replied", "archived"]);

export const contactMessages = pgTable("contact_messages", {
  id: id(),
  type: text("type").notNull().default("contact"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  subject: text("subject").notNull(),
  text: text("text").notNull(),
  status: messageStatus("status").notNull().default("new"),
  repliedAt: timestamp("replied_at", { withTimezone: true }),
  repliedBy: text("replied_by").references(() => users.id, { onDelete: "set null" }),
  isDemo: isDemo(),
  ...stamps(),
  deletedAt: deletedAt(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: id(),
  email: text("email").notNull().unique(),
  /** Random token for the confirm and unsubscribe links. */
  token: text("token").notNull().unique(),
  lang: text("lang").notNull().default("en"),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
  isDemo: isDemo(),
  createdAt: createdAt(),
});

export const newsletterIssues = pgTable("newsletter_issues", {
  id: id(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").$type<"draft" | "sending" | "sent">().notNull().default("draft"),
  sentCount: integer("sent_count").notNull().default(0),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  ...stamps(),
});

/** UI strings and content text: English → Kinyarwanda. */
export const translations = pgTable("translations", {
  en: text("en").primaryKey(),
  rw: text("rw").notNull(),
  updatedBy: text("updated_by"),
  ...stamps(),
});

/* ------------------------------------------------------------------------------------------------
 * Giving
 * ---------------------------------------------------------------------------------------------- */

export const funds = pgTable("funds", {
  id: id(),
  name: text("name").notNull().unique(),
  active: boolean("active").notNull().default(true),
  position: position(),
  ...stamps(),
});

export const donationFrequency = pgEnum("donation_frequency", ["one_time", "monthly"]);
export const donationStatus = pgEnum("donation_status", [
  "pending",
  "succeeded",
  "failed",
  "refunded",
]);

export const donations = pgTable(
  "donations",
  {
    id: id(),
    stripeSessionId: text("stripe_session_id").unique(),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    stripeInvoiceId: text("stripe_invoice_id").unique(),
    stripeSubscriptionId: text("stripe_subscription_id"),
    stripeCustomerId: text("stripe_customer_id"),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull().default("aud"),
    frequency: donationFrequency("frequency").notNull(),
    fund: text("fund").notNull(),
    status: donationStatus("status").notNull().default("pending"),
    donorName: text("donor_name").notNull().default(""),
    donorEmail: text("donor_email").notNull().default(""),
    /** The $20 member contribution, linked to the member record. */
    memberId: text("member_id").references(() => members.id, { onDelete: "set null" }),
    receiptSentAt: timestamp("receipt_sent_at", { withTimezone: true }),
    isDemo: isDemo(),
    ...stamps(),
  },
  (t) => [index("donations_created_idx").on(t.createdAt)],
);

export const recurringGifts = pgTable("recurring_gifts", {
  id: id(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  kind: text("kind").$type<"gift" | "member_contribution">().notNull().default("gift"),
  memberId: text("member_id").references(() => members.id, { onDelete: "set null" }),
  donorName: text("donor_name").notNull().default(""),
  donorEmail: text("donor_email").notNull().default(""),
  amountCents: integer("amount_cents").notNull(),
  fund: text("fund").notNull(),
  status: text("status").notNull().default("active"),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  ...stamps(),
});

/** Stripe webhook events already handled: Stripe retries, so each is processed once. */
export const stripeEvents = pgTable("stripe_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------------------------------------
 * System
 * ---------------------------------------------------------------------------------------------- */

export const auditLog = pgTable(
  "audit_log",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    userId: text("user_id"),
    userEmail: text("user_email"),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    detail: jsonb("detail").$type<Record<string, unknown>>(),
    ip: text("ip"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_log_created_idx").on(t.createdAt)],
);

/** Fixed-window counters for public forms and sign-in, shared by every server instance. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

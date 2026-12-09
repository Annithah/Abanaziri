import type { PhotoName } from "./images";

/** A picture, recording or film in the media library (media_assets), resolved by its slug. */
export interface MediaInfo {
  slug: string;
  kind: "image" | "audio" | "video" | "document";
  src: string;
  /** The 800px rendition, when there is one. */
  small: string | null;
  width: number;
  height: number;
  alt: string;
  altRw: string;
  credit: string;
  sourceUrl: string;
  licence: string;
  showsMinors: boolean;
  childConsent: boolean;
  /** Audio: normalised peaks (0–1) for the arc waveform, and the length in seconds. */
  peaks: number[] | null;
  seconds: number | null;
}

/** A number the ministry must confirm. While `value` is null the `placeholder` stays visible. */
export interface Stat {
  id: string;
  value: number | null;
  suffix?: string;
  placeholder: string;
  label: string;
}

export interface SiteSettings {
  address: string;
  email: string;
  phone: string;
  gatheringTimes: string;
  facebook: string;
  instagram: string;
  youtube: string;
  whatsapp: string;
  loaderEnabled: boolean;
  defaultTheme: "system" | "light" | "dark";
}

export type HomeSectionId =
  | "scripture"
  | "who"
  | "what"
  | "programmes"
  | "voices"
  | "worship"
  | "word"
  | "lights"
  | "events"
  | "give";

export type PatternName = "none" | "rosette" | "rising" | "cross" | "imigongo" | "constellation";

export interface HomeSection {
  id: HomeSectionId;
  label: string;
  visible: boolean;
  pattern: PatternName;
}

export interface HomeSettings {
  eyebrow: string;
  titleTop: string;
  titleGold: string;
  titleEnd: string;
  text: string;
  videoDesktop: string;
  videoPhone: string;
  poster: string;
  posterPhone: string;
  stats: Stat[];
  sections: HomeSection[];
}

export interface Lights {
  count: number;
  sources: { prayer: boolean; gift: boolean; member: boolean; rsvp: boolean };
  recent: { id: string; source: string; at: string }[];
}

export interface Ministry {
  id: string;
  title: string;
  titleRw: string;
  purpose: string[];
  activities: string[];
  meets: string;
  contact: string;
  photo: PhotoName;
  published: boolean;
}

export interface Partner {
  name: string;
  url: string;
}

export interface Programme {
  slug: string;
  number: string;
  title: string;
  summary: string;
  intro: string[];
  activities: string[];
  stats: Stat[];
  partners: Partner[];
  photo: PhotoName;
  draft: boolean;
  published: boolean;
}

export type EventTag = "Worship" | "Outreach" | "Youth" | "Programmes" | "Assembly";

export interface Rsvp {
  id: string;
  name: string;
  email: string;
  guests: number;
  at: string;
}

export interface MinistryEvent {
  id: string;
  title: string;
  tag: EventTag;
  /** ISO date-time, or null until the ministry confirms it. */
  date: string | null;
  place: string;
  summary: string;
  details: string[];
  photo: PhotoName;
  featured: boolean;
  /** Seats including guests; null = no limit. */
  capacity: number | null;
  published: boolean;
  /** People coming (guests included). Public pages get this, never the list. */
  going: number;
  /** Admin only. */
  rsvps: Rsvp[];
}

export interface Album {
  id: string;
  title: string;
  photo: PhotoName;
  date: string;
}

export type Crop = "arch" | "pill" | "circle" | "card";

export interface GalleryItem {
  id: string;
  /** A media library slug: one of the seeded photos, or an uploaded one. */
  photo: PhotoName;
  caption: string;
  album: string;
  crop: Crop;
  childConsent: boolean;
  hidden: boolean;
}

export type PrayerStatus = "pending" | "public" | "private" | "answered" | "hidden";

export interface Prayer {
  id: string;
  name: string;
  category: string;
  text: string;
  at: string;
  prayed: number;
  status: PrayerStatus;
  sample: boolean;
  anonymous: boolean;
}

export interface Word {
  id: string;
  word: string;
  say: string;
  meaning: string;
  verse: string;
  reference: string;
  /** Monday of the week it is scheduled for (YYYY-MM-DD), or "" when unscheduled. */
  week: string;
  /** Media slug of the pronunciation recording, or "" until one is uploaded. */
  audio: string;
}

export interface Testimony {
  id: string;
  speaker: string;
  topic: string;
  title: string;
  transcript: string;
  seconds: number;
  photo: PhotoName;
  /** Media slug of the recording, or "" until one is uploaded. */
  audio: string;
  consent: boolean;
  published: boolean;
}

export interface Leader {
  id: string;
  role: string;
  roleRw: string;
  name: string;
  bio: string;
  term: string;
  termStart: string;
  termEnd: string;
  /** Media library slug of their portrait; empty shows the ministry mark. */
  photo?: string;
}

export interface GiftTier {
  amount: number;
  impact: string;
}

export interface Donation {
  id: string;
  name: string;
  email: string;
  amount: number;
  fund: string;
  frequency: "Monthly" | "One time";
  status: "pending" | "succeeded" | "failed" | "refunded";
  at: string;
  demo: boolean;
}

export interface Giving {
  tiers: GiftTier[];
  funds: string[];
  breakdown: { label: string; percent: number | null }[];
  donations: Donation[];
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  region: string;
  joined: string;
  status: "active" | "inactive" | "suspended";
  ministryRoles: string[];
  /** This month's $20 contribution is recorded as paid. */
  paid: boolean;
  /** How it was paid, when it was: stripe, cash, bank_transfer or manual. */
  paidBy: string;
  /** A monthly Stripe subscription pays it automatically. */
  autopay: boolean;
  demo: boolean;
}

export interface WelfareNote {
  id: string;
  memberId: string;
  note: string;
  author: string;
  at: string;
}

export type ApplicationStage = "New" | "Committee review" | "Approved" | "Declined";

export interface Application {
  id: string;
  name: string;
  email: string;
  phone: string;
  region: string;
  letter: string;
  ministries: string[];
  stage: ApplicationStage;
  /** Days since the request arrived. The constitution allows 30 days to answer. */
  daysWaiting: number;
  /** ISO date by which the committee must answer (received + 30 days). */
  dueBy: string;
  receivedAt: string;
}

export interface Assembly {
  id: string;
  title: string;
  kind: "Ordinary" | "Emergency";
  date: string | null;
  agenda: string;
  invitationsSentAt: string | null;
  invitationsCount: number;
  /** Media slug of the minutes (private document), or "". */
  minutes: string;
  attendance: number | null;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  topic: string;
  subject: string;
  text: string;
  at: string;
  status: "New" | "Replied" | "Archived";
}

export interface Subscriber {
  id: string;
  email: string;
  at: string;
  confirmed: boolean;
}

export interface TeamUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  disabled: boolean;
}

/** Everything the public site shows and the admin edits. One key = one future table. */
export interface Content {
  site: SiteSettings;
  home: HomeSettings;
  lights: Lights;
  ministries: Ministry[];
  programmes: Programme[];
  events: MinistryEvent[];
  albums: Album[];
  gallery: GalleryItem[];
  prayers: Prayer[];
  words: Word[];
  testimonies: Testimony[];
  leaders: Leader[];
  giving: Giving;
  members: Member[];
  applications: Application[];
  assemblies: Assembly[];
  messages: Message[];
  subscribers: Subscriber[];
  team: TeamUser[];
  welfare: WelfareNote[];
  /** The media library, by slug. */
  media: Record<string, MediaInfo>;
  /** Kinyarwanda written in the admin, keyed by the English text. */
  translations: Record<string, string>;
}

/** The keys an admin can change through the generic save. */
export type ContentKey = keyof Content;

import type { PhotoName } from "./images";

export type PatternKind = "none" | "rosette" | "rising" | "grid" | "imigongo" | "constellation";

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

export interface HomeSection {
  id: HomeSectionId;
  label: string;
  visible: boolean;
  pattern: PatternKind;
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
  chapters: string[];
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

export interface Programme {
  slug: string;
  number: string;
  title: string;
  summary: string;
  intro: string[];
  activities: string[];
  stats: Stat[];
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
  photo: PhotoName;
  /** An uploaded picture (data URL). Replaces `photo` when present. */
  src?: string;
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
}

export interface Testimony {
  id: string;
  speaker: string;
  topic: string;
  title: string;
  transcript: string;
  seconds: number;
  photo: PhotoName;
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
}

export interface GiftTier {
  amount: number;
  impact: string;
}

export interface Donation {
  id: string;
  name: string;
  amount: number;
  fund: string;
  frequency: "Monthly" | "One time";
  at: string;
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
  region: string;
  joined: string;
  paid: boolean;
}

export type ApplicationStage = "New" | "Committee review" | "Approved" | "Declined";

export interface Application {
  id: string;
  name: string;
  stage: ApplicationStage;
  /** Days since the request arrived. The constitution allows 30 days to answer. */
  daysWaiting: number;
}

export interface Assembly {
  id: string;
  title: string;
  kind: "Ordinary" | "Emergency";
  date: string | null;
  agenda: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  topic: string;
  subject: string;
  text: string;
  at: string;
  status: "New" | "Replied";
}

export interface Subscriber {
  id: string;
  email: string;
  at: string;
}

export interface TeamUser {
  id: string;
  name: string;
  role: string;
  access: string;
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
  /** Kinyarwanda written in the admin, keyed by the English text. */
  translations: Record<string, string>;
}

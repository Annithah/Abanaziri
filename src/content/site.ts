import type { HomeSettings, Lights, SiteSettings } from "./types";

export const site: SiteSettings = {
  address: "Yarrabilba, Brisbane, Queensland [FULL ADDRESS]",
  email: "[EMAIL TO CONFIRM]",
  phone: "[NUMBER TO CONFIRM]",
  gatheringTimes: "[DAY & TIME TO CONFIRM]",
  facebook: "",
  instagram: "",
  youtube: "",
  whatsapp: "",
  loaderEnabled: true,
  defaultTheme: "system",
};

export const home: HomeSettings = {
  eyebrow: "Murakaza neza · Welcome",
  titleTop: "Set apart",
  titleGold: "to carry the",
  titleEnd: "Good News",
  text: "A family of believers rooted in Rwanda, planted in Australia, sent to the whole world.",
  videoDesktop: "/media/hero.mp4",
  videoPhone: "/media/hero-mobile.mp4",
  poster: "/media/hero-poster.jpg",
  posterPhone: "/media/hero-poster-mobile.jpg",
  stats: [
    { id: "members", value: null, suffix: "+", placeholder: "[000]+", label: "Members & friends" },
    { id: "programmes", value: 4, placeholder: "[00]", label: "Programmes" },
    { id: "years", value: null, placeholder: "[00]", label: "Years of ministry" },
  ],
  sections: [
    { id: "scripture", label: "Scripture monument", visible: true, pattern: "none" },
    { id: "who", label: "Who we are", visible: true, pattern: "none" },
    { id: "what", label: "What we do", visible: true, pattern: "none" },
    { id: "programmes", label: "Programmes preview", visible: true, pattern: "imigongo" },
    { id: "voices", label: "Testimony Voices", visible: true, pattern: "none" },
    { id: "worship", label: "Worship stage", visible: true, pattern: "rising" },
    { id: "word", label: "Word of the Week", visible: true, pattern: "none" },
    { id: "lights", label: "Add your light", visible: true, pattern: "constellation" },
    { id: "events", label: "Upcoming events", visible: true, pattern: "none" },
    { id: "give", label: "Give band", visible: true, pattern: "rosette" },
  ],
};

export const lights: Lights = {
  count: 1248,
  sources: { prayer: true, gift: true, member: true, rsvp: true },
  recent: [],
};

export const scripture = {
  text: "Go into all the world and preach the gospel to every creature.",
  reference: "Mark 16:15",
  rw: "Kwamamaza ubutumwa bwiza bwa Yesu Kristu",
};

export const visionMission = {
  vision: {
    en: "To proclaim the Good News of Jesus Christ, as He commanded in Mark 16:15.",
    rw: "Kwamamaza ubutumwa bwiza bwa Yesu Kristu.",
  },
  mission: {
    en: "To make true disciples who turn from sin and strive to follow in the footsteps of Christ.",
    rw: "Guhindura abantu kuba abigishwa nyakuri bakitandukanya n'icyaha, bagaharanira kugera ikirenge mucya Christo.",
  },
};

/** The eight objectives, with the constitution's own Kinyarwanda wording. */
export const objectives = [
  {
    en: "Care for the complete growth of every person, so that the man or woman of God is mature and equipped for every good work.",
    rw: "Kwita kw'iterambere ry'umuntu muburyo bwuzuye.",
  },
  {
    en: "Proclaim the gospel inside and outside the church to people who do not yet know God or have not yet received Jesus as Lord and Saviour.",
    rw: "Ivugabutumwa munsengero no hanze yazo.",
  },
  {
    en: "Worship and praise God through dance and song.",
    rw: "Kuramya no guhimbaza Imana mumbyino no mundirimbo.",
  },
  { en: "Help those who are vulnerable or in need.", rw: "Gufasha abatishoboye." },
  { en: "Train people to become evangelists.", rw: "Gutoza abantu kuba abavugabutumwa." },
  {
    en: "Promote the wellbeing of our members.",
    rw: "Guteza imbere imibereho myiza y'abanyamuryango.",
  },
  {
    en: "Reach young people in the Australian community who use drugs, and encourage them toward the good path of salvation.",
    rw: "Kwita kurubyiruko rwo muri community ya Australia rukoresha ibiyobyabwenge.",
  },
  {
    en: "Promote a culture of unity and reconciliation in the community where we live.",
    rw: "Kwimakaza umuco w'ubumwe n'ubwiyunge muri community dutuyemo.",
  },
];

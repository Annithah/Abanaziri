export type Lang = "en" | "rw";

/**
 * Kinyarwanda for UI strings and headings, keyed by the English text. A string without an entry is
 * shown in English with a visible [RW TO TRANSLATE] mark, so gaps are easy to find.
 * Wording comes from the ministry's constitution and design brief; nav labels still need a review.
 */
export const rw: Record<string, string> = {
  Home: "Ahabanza",
  About: "Abo turi",
  Ministries: "Imirimo",
  Programmes: "Gahunda",
  Events: "Ibikorwa",
  Gallery: "Amashusho",
  "Prayer Wall": "Amasengesho",
  Contact: "Twandikire",
  Give: "Tanga",
  Menu: "Menu",
  Newsletter: "Amakuru",
  "Our story": "Amateka yacu",
  "Who we are": "Abo turi",
  Vision: "Icyerekezo",
  Mission: "Inshingano",
  Evangelism: "Ivugabutumwa",
  "Worship & Praise": "Kuramya no Guhimbaza",
  Prayer: "Amasengesho",
  "Training Evangelists": "Gutoza Abavugabutumwa",
  "Youth & Recovery": "Urubyiruko",
  "Care & Compassion": "Ubugiraneza",
  "Unity & Reconciliation": "Ubumwe n'Ubwiyunge",
  "Members' Wellbeing": "Imibereho Myiza",
  "Word of the Week": "Ijambo ry'icyumweru",
  "Our eight objectives": "Intego zacu umunani",
  "General Assembly": "Inteko Rusange",
  "Executive Committee": "Komite Nshingwabikorwa",
};

export function translate(lang: Lang, text: string, edited: Record<string, string> = {}): string {
  if (lang === "en") return text;
  return (edited[text] || rw[text]) ?? `${text} [RW TO TRANSLATE]`;
}

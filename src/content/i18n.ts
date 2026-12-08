export type Lang = "en" | "rw";

/**
 * Kinyarwanda for UI strings and headings, keyed by the English text. A string without an entry is
 * shown in English, with a small "RW soon" hint on the page; the admin lists the gaps.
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
  Support: "Shyigikira",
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

  // Drafts for everyday words. A Kinyarwanda speaker in the ministry should review these.
  All: "Byose",
  "All events": "Ibikorwa byose",
  "All programmes": "Gahunda zose",
  Back: "Subira inyuma",
  "Become a member": "Ba umunyamuryango",
  Cancel: "Kureka",
  "Choose your gift": "Hitamo impano yawe",
  "Contact us": "Twandikire",
  "Continue to give": "Komeza utange",
  Email: "Imeyili",
  Enter: "Injira",
  Founded: "Yashinzwe",
  "Give monthly": "Tanga buri kwezi",
  "Give once": "Tanga rimwe",
  "How can we pray for you?": "Twagusengera dute?",
  "How many people?": "Abantu bangahe?",
  "How often?": "Kangahe?",
  "I prayed": "Nasenze",
  "Join the choir": "Injira muri korali",
  "Join us": "Twifatanye",
  Leadership: "Ubuyobozi",
  "Members & friends": "Abanyamuryango n'inshuti",
  Message: "Ubutumwa",
  Monthly: "Buri kwezi",
  "More events": "Ibindi bikorwa",
  "Need prayer?": "Ukeneye amasengesho?",
  Newest: "Ibishya",
  "Next gathering": "Igiterane gikurikira",
  "One time": "Rimwe",
  "Open the map": "Fungura ikarita",
  "Other programmes": "Izindi gahunda",
  "Our values": "Indangagaciro zacu",
  "Questions people ask": "Ibibazo abantu babaza",
  "Save my place": "Bika umwanya wanjye",
  "Save your place": "Bika umwanya wawe",
  "Send message": "Ohereza ubutumwa",
  "Send my prayer": "Ohereza isengesho ryanjye",
  "Thank you": "Murakoze",
  "The meaning of our name": "Icyo izina ryacu risobanura",
  Videos: "Videwo",
  "Visit us": "Mudusure",
  Volunteer: "Ba umukorerabushake",
  "What we offer": "Ibyo dukora",
  "Where your gift goes": "Aho impano yawe ijya",
  "Your name": "Izina ryawe",
};

/** Phrases asked for in Kinyarwanda that have no translation yet (drives the "RW soon" hint). */
export const missingRw = new Set<string>();

/** Kinyarwanda when there is a translation, otherwise the English text (never a visible marker). */
export function translate(lang: Lang, text: string, edited: Record<string, string> = {}): string {
  if (lang === "en" || !text) return text;
  const found = edited[text] || rw[text];
  if (found) return found;
  missingRw.add(text);
  return text;
}

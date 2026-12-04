import type { Album, Crop, GalleryItem } from "./types";
import type { PhotoName } from "./images";

const date = "[DATE TO CONFIRM]";

export const albums: Album[] = [
  { id: "community", title: "Community & Unity", photo: "church-grandmother", date },
  { id: "outreach", title: "Outreach", photo: "community-gathering", date },
  { id: "worship", title: "Worship & Praise", photo: "woman-praying-headwrap", date },
  { id: "youth-career", title: "Youth Career School", photo: "tailor-window", date },
  { id: "celebrations", title: "Celebrations", photo: "dancers-dresses", date },
  { id: "teen-mothers", title: "Teen Mothers Back to School", photo: "girl-writing-behind", date },
];

const raw: [PhotoName, string, string, Crop][] = [
  ["singers-traditional", "Three voices, one song", "worship", "card"],
  ["mother-carrying-child", "Carried with love", "teen-mothers", "arch"],
  ["drummers", "The first beat", "worship", "circle"],
  ["tailor-lesson", "A tailoring lesson", "youth-career", "card"],
  ["outdoor-preaching", "The Word outdoors", "outreach", "card"],
  ["women-embrace", "Sisters", "community", "pill"],
  ["singer-joy", "Joy, out loud", "worship", "arch"],
  ["students-laptops", "Learning together", "youth-career", "card"],
  ["shared-food", "There is always room at the table", "community", "card"],
  ["little-graduate", "Small gown, big day", "celebrations", "arch"],
  ["praying-together", "Praying as one", "worship", "circle"],
  ["tea-picker-rwanda", "The hills we come from", "community", "card"],
  ["youth-basketball", "Saturday afternoon", "outreach", "card"],
  ["traditional-dress", "Dressed for thanksgiving", "celebrations", "pill"],
  ["man-praying-garden", "A quiet morning", "worship", "card"],
  ["friends-outdoors", "Laughter after the service", "community", "card"],
  ["young-men-friends", "Brothers", "outreach", "arch"],
  ["mother-baby-reading", "First stories", "teen-mothers", "card"],
];

export const gallery: GalleryItem[] = raw.map(([photo, caption, album, crop], i) => ({
  id: `g${i + 1}`,
  photo,
  caption,
  album,
  crop,
  childConsent: true,
  hidden: false,
}));

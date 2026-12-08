import type { Prayer } from "./types";

export const prayerCategories = [
  "Healing",
  "Family",
  "Work & studies",
  "Salvation",
  "Thanksgiving",
  "Other",
];

type Sample = [
  name: string,
  category: string,
  at: string,
  prayed: number,
  status: Prayer["status"],
  text: string,
];

/** Invented sample requests so the wall can be reviewed. Each is labelled "Sample" on the page. */
const samples: Sample[] = [
  [
    "Claudine",
    "Family",
    "2 hours ago",
    24,
    "public",
    "Please pray for my parents in Kigali. I have not been able to travel home this year and I miss them.",
  ],
  [
    "Anonymous",
    "Work & studies",
    "5 hours ago",
    31,
    "public",
    "I have my final exams next week and I am afraid. Pray that I remember what I have studied.",
  ],
  [
    "Eric",
    "Thanksgiving",
    "Yesterday",
    58,
    "answered",
    "I found work after eight months. Thank you to everyone who prayed with me.",
  ],
  [
    "Anonymous",
    "Healing",
    "Yesterday",
    47,
    "public",
    "For my sister, who is waiting for test results.",
  ],
  [
    "Grace",
    "Salvation",
    "2 days ago",
    36,
    "public",
    "My brother is asking questions about Jesus for the first time. Pray for wisdom in how I answer.",
  ],
  [
    "Anonymous",
    "Family",
    "3 days ago",
    62,
    "public",
    "We have not spoken as a family for a long time. Pray for the courage to make the first phone call.",
  ],
  [
    "Yvette",
    "Healing",
    "4 days ago",
    71,
    "answered",
    "The surgery went well. God is faithful. Please keep praying for her recovery.",
  ],
  [
    "Jean",
    "Other",
    "5 days ago",
    40,
    "public",
    "I am new in Brisbane and it is lonely. Pray that I find good friends here.",
  ],
  [
    "Anonymous",
    "Other",
    "6 days ago",
    93,
    "public",
    "Thirty days clean today. Pray for thirty more.",
  ],
  [
    "Diane",
    "Work & studies",
    "Today",
    0,
    "pending",
    "Pray for the volunteers teaching our children on Sundays.",
  ],
  ["Anonymous", "Family", "Today", 0, "private", "A private request for the prayer team."],
];

export const prayers: Prayer[] = samples.map(([name, category, at, prayed, status, text], i) => ({
  id: `p${i + 1}`,
  name,
  category,
  text,
  at,
  prayed,
  status,
  sample: true,
  anonymous: name === "Anonymous",
}));

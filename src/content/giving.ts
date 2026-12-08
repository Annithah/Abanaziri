import type { Application, Giving, Member, Message, Subscriber } from "./types";

export const giving: Giving = {
  tiers: [
    {
      amount: 20,
      impact: "Our monthly member contribution. Helps buy learning materials for a student.",
    },
    { amount: 50, impact: "Helps with a uniform and school supplies for a young mother." },
    { amount: 100, impact: "Helps fund a month of mentoring and counselling." },
  ],
  funds: [
    "Where needed most",
    "Education Project",
    "Teen Mothers Back to School",
    "Youth Career School",
    "Evangelism",
    "Care & Compassion",
  ],
  breakdown: ["Programmes", "Outreach", "Care", "Running costs"].map((label) => ({
    label,
    percent: null,
  })),
  donations: [
    {
      id: "d1",
      name: "Demo giver 1",
      amount: 50,
      fund: "Teen Mothers Back to School",
      frequency: "Monthly",
      at: "Today",
      email: "",
      status: "succeeded",
      demo: true,
    },
    {
      id: "d2",
      name: "Demo giver 2",
      amount: 20,
      fund: "Where needed most",
      frequency: "Monthly",
      at: "Yesterday",
      email: "",
      status: "succeeded",
      demo: true,
    },
    {
      id: "d3",
      name: "Demo giver 3",
      amount: 100,
      fund: "Youth Career School",
      frequency: "One time",
      at: "2 days ago",
      email: "",
      status: "succeeded",
      demo: true,
    },
    {
      id: "d4",
      name: "Demo giver 4",
      amount: 35,
      fund: "Evangelism",
      frequency: "One time",
      at: "4 days ago",
      email: "",
      status: "succeeded",
      demo: true,
    },
  ],
};

/* Demo records for the admin prototype. None of these are real people. */
const regions = [
  "Queensland",
  "Queensland",
  "New South Wales",
  "Queensland",
  "Victoria",
  "Queensland",
  "South Australia",
  "Western Australia",
  "Rwanda",
];

export const members: Member[] = Array.from({ length: 25 }, (_, i) => ({
  id: `m${i + 1}`,
  name: `Demo member ${String(i + 1).padStart(2, "0")}`,
  region: regions[i % regions.length] ?? "Queensland",
  email: "",
  phone: "",
  joined: "[DATE]",
  status: "active",
  ministryRoles: [],
  paid: i < 18,
  paidBy: i < 18 ? "manual" : "",
  autopay: false,
  demo: true,
}));

const demoApplication = (
  id: string,
  letter: string,
  stage: Application["stage"],
  daysWaiting: number,
): Application => ({
  id,
  name: `Demo applicant ${letter}`,
  email: `demo-applicant-${letter.toLowerCase()}@example.org`,
  phone: "",
  region: "Queensland",
  letter: "[DEMO LETTER OF REQUEST]",
  ministries: [],
  stage,
  daysWaiting,
  dueBy: "",
  receivedAt: "",
});

export const applications: Application[] = [
  demoApplication("a1", "A", "New", 2),
  demoApplication("a2", "B", "New", 6),
  demoApplication("a3", "C", "Committee review", 21),
  demoApplication("a4", "D", "Committee review", 14),
  demoApplication("a5", "E", "Committee review", 9),
  demoApplication("a6", "F", "Approved", 17),
];

export const messages: Message[] = [
  {
    id: "msg1",
    name: "Demo visitor",
    email: "visitor@example.com",
    topic: "Visit a service",
    subject: "First visit",
    text: "Hello, we would like to come with our two children. Is there something for them during the service?",
    at: "Today",
    status: "New",
  },
];

export const subscribers: Subscriber[] = [
  { id: "s1", email: "subscriber@example.com", at: "Yesterday", confirmed: true },
];

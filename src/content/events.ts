import type { MinistryEvent } from "./types";

const common = {
  date: null,
  place: "Yarrabilba QLD [VENUE TO CONFIRM]",
  featured: false,
  capacity: null,
  published: true,
  going: 0,
};

const demoRsvps = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `demo-${i}`,
    name: `Demo guest ${i + 1}`,
    email: "guest@example.com",
    guests: 2,
    at: "Demo",
  }));

export const events: MinistryEvent[] = [
  {
    ...common,
    id: "worship-night",
    title: "Worship Night",
    tag: "Worship",
    summary: "An evening of song, dance and prayer in Kinyarwanda and English.",
    details: [
      "Come as you are. The first songs are easy to follow, and we sing in both languages.",
      "There is time for prayer at the end, and tea afterwards for anyone who wants to stay and talk.",
    ],
    photo: "congregation-singing",
    featured: true,
    rsvps: demoRsvps(38),
  },
  {
    ...common,
    id: "outreach-day",
    title: "Outreach Day",
    tag: "Outreach",
    summary: "We go out in small teams to visit, listen, pray and help where we can.",
    details: [
      "Teams leave together after a short briefing. If it is your first time you will be paired with someone experienced.",
      "Bring comfortable shoes and a water bottle. We share a meal when everyone is back.",
    ],
    photo: "community-gathering",
    rsvps: demoRsvps(4),
  },
  {
    ...common,
    id: "youth-gathering",
    title: "Youth Gathering",
    tag: "Youth",
    summary: "Sport, food, honest conversation and a short message for young people.",
    details: [
      "Friends are welcome, whatever they believe. Parents can drop off and pick up.",
      "Mentors are there the whole time for anyone who wants to talk.",
    ],
    photo: "youth-team",
    rsvps: demoRsvps(3),
  },
  {
    ...common,
    id: "teen-mothers-graduation",
    title: "Teen Mothers Graduation",
    tag: "Programmes",
    summary: "We celebrate the young women finishing this year, and the families behind them.",
    details: [
      "Certificates, thanksgiving and a shared meal. Children are very welcome.",
      "Please ask before taking photos: every picture of a student or child needs consent.",
    ],
    photo: "graduates",
    rsvps: demoRsvps(5),
  },
  {
    ...common,
    id: "choir-concert",
    title: "Choir Concert",
    tag: "Worship",
    summary: "Our choir and guests, from Rwandan praise to the hymns everyone knows.",
    details: [
      "Songs in Kinyarwanda and English, with time to sing together.",
      "Bring a friend who has never heard Rwandan worship.",
    ],
    photo: "choir-monochrome",
    rsvps: [],
  },
  {
    ...common,
    id: "general-assembly",
    title: "General Assembly",
    tag: "Assembly",
    summary:
      "Once a year all members review our work, approve the plan and budget, and elect leaders.",
    details: [
      "Invitations and the agenda are sent to members at least 30 days before the meeting.",
      "Decisions are taken by majority. Two thirds of active members need to be present.",
    ],
    photo: "community-meeting",
    rsvps: [],
  },
];

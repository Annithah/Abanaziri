import type { Ministry } from "./types";

const common = {
  meets: "[MEETING TIME TO CONFIRM]",
  contact: "[CONTACT PERSON]",
  published: true,
};

export const ministries: Ministry[] = [
  {
    ...common,
    id: "evangelism",
    title: "Evangelism",
    titleRw: "Ivugabutumwa",
    purpose: [
      "We carry the gospel beyond the church walls: to neighbours, workplaces, hospitals and homes, to people who have not yet received Jesus as Lord and Saviour.",
      "Most of it is quiet. A conversation at the school gate. A visit to someone who is unwell. A testimony told honestly over a cup of tea.",
      "When somebody says yes to Christ we do not leave them there. We walk with new believers until they can stand, and then until they can carry someone else.",
    ],
    activities: [
      "Outreach days",
      "Home and hospital visits",
      "Sharing testimonies",
      "Follow-up of new believers",
    ],
    photo: "outdoor-preaching",
  },
  {
    ...common,
    id: "worship",
    title: "Worship & Praise",
    titleRw: "Kuramya no Guhimbaza",
    purpose: [
      "We glorify God with song and dance, from Rwandan rhythms to the hymns many of us learned from our grandparents.",
      "The choir is a place to belong as much as a place to sing. People arrive nervous and leave with friends.",
      "Rehearsals are coordinated by the Deputy Representative, who also looks after the singers' growth.",
    ],
    activities: ["Choir", "Dance team", "Worship nights", "Regular rehearsals"],
    photo: "choir-robes",
  },
  {
    ...common,
    id: "prayer",
    title: "Prayer",
    titleRw: "Amasengesho",
    purpose: [
      "Prayer is the heartbeat of the ministry. Before we plan, we pray. When plans fail, we pray.",
      "Our Prayer Leader guides regular meetings and seasons of fasting, and keeps every private request in confidence.",
      "You do not need the right words to join. Some of the most faithful people in the room barely speak.",
    ],
    activities: [
      "Prayer meetings",
      "Fasting seasons",
      "Intercession for members and the nations",
      "The online Prayer Wall",
    ],
    photo: "praying-together",
  },
  {
    ...common,
    id: "training",
    title: "Training Evangelists",
    titleRw: "Gutoza Abavugabutumwa",
    purpose: [
      "Many believers love Jesus and still freeze when a colleague asks them why. We help with that.",
      "In small groups we study the Word, practise telling our own story, and learn to listen before we answer.",
      "Each person is paired with someone more experienced, so the training carries on outside the classroom.",
    ],
    activities: ["Bible study", "Evangelism modules", "One-to-one mentoring", "Practice outreach"],
    photo: "bible-notes",
  },
  {
    ...common,
    id: "youth",
    title: "Youth & Recovery",
    titleRw: "Urubyiruko",
    purpose: [
      "We walk with young people in the Australian community affected by drugs, offering friendship, mentoring and the hope of salvation.",
      "Nobody is a project here. We play sport, share food and turn up again next week, because trust is built slowly.",
      "Where someone needs clinical help, we connect them with professional services and stay beside them through it.",
    ],
    activities: ["Youth nights", "Mentoring", "Sport", "Referrals to professional support"],
    photo: "youth-basketball",
  },
  {
    ...common,
    id: "care",
    title: "Care & Compassion",
    titleRw: "Ubugiraneza",
    purpose: [
      "Faith acts. When a family is going through a hard season, we show up with food, time and practical help.",
      "We learn about needs from our members, from neighbours, and sometimes just from noticing an empty seat.",
      "Help is given with dignity and without conditions, whether or not someone ever comes to a service.",
    ],
    activities: ["Meals and groceries", "Visits", "Practical support", "Walking with newcomers"],
    photo: "sisters-embrace",
  },
  {
    ...common,
    id: "unity",
    title: "Unity & Reconciliation",
    titleRw: "Ubumwe n'Ubwiyunge",
    purpose: [
      "Our community knows what division costs. We also know what grace can rebuild.",
      "We make room for people to speak, to listen and to forgive, and we teach our children to do the same.",
      "This work reaches beyond our own members, into the neighbourhoods and cultures we share in Queensland.",
    ],
    activities: ["Community conversations", "Shared meals", "Heritage days", "Peacemaking support"],
    photo: "joined-hands",
  },
  {
    ...common,
    id: "wellbeing",
    title: "Members' Wellbeing",
    titleRw: "Imibereho Myiza",
    purpose: [
      "We want to know each member's life, not only their name: the new baby, the job interview, the loss.",
      "The Deputy Representative keeps an eye on who may need support and makes sure nobody carries it alone.",
      "Celebrations matter as much as hardships, so we show up for both.",
    ],
    activities: ["Welcoming new members", "Family visits", "Celebrations", "Support in hardship"],
    photo: "family-table",
  },
];

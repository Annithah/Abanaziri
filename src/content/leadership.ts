import type { Assembly, Leader, TeamUser } from "./types";

const name = "[NAME]";
const term = "[TERM DATES]";

export const leaders: Leader[] = [
  {
    id: "representative",
    role: "Legal Representative",
    roleRw: "Umuvugizi",
    name,
    bio: "Represents the ministry and guards its vision and mission.",
    term,
    termStart: "",
    termEnd: "",
    photo: "leader-blue-suit",
  },
  {
    id: "deputy",
    role: "Deputy Representative",
    roleRw: "Umuvugizi wungirije",
    name,
    bio: "Cares for members' wellbeing and coordinates the choir.",
    term,
    termStart: "",
    termEnd: "",
  },
  {
    id: "secretary",
    role: "Secretary",
    roleRw: "Umunyamabanga",
    name,
    bio: "Keeps our records, letters and assembly minutes.",
    term,
    termStart: "",
    termEnd: "",
  },
  {
    id: "treasurer",
    role: "Treasurer",
    roleRw: "Umubitsi",
    name,
    bio: "Looks after contributions and reports to the Assembly.",
    term,
    termStart: "",
    termEnd: "",
  },
  {
    id: "prayer",
    role: "Prayer Leader",
    roleRw: "Umunyamasengesho",
    name,
    bio: "Leads prayer meetings, fasting and intercession.",
    term,
    termStart: "",
    termEnd: "",
  },
  {
    id: "advisors",
    role: "Advisors",
    roleRw: "Abajyanama",
    name: "[NAMES]",
    bio: "Offer wisdom and perspective to the committee.",
    term,
    termStart: "",
    termEnd: "",
  },
];

export const assemblies: Assembly[] = [
  {
    id: "ordinary",
    title: "Annual General Assembly",
    kind: "Ordinary",
    date: null,
    agenda: "Activity report, financial report, plan and budget, elections",
    invitationsSentAt: null,
    invitationsCount: 0,
    minutes: "",
    attendance: null,
  },
];

/** Admin accounts now live in the database (Users & Roles). The seed creates the first admin. */
export const team: TeamUser[] = [];

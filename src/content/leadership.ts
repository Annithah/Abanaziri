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
  },
  {
    id: "deputy",
    role: "Deputy Representative",
    roleRw: "Umuvugizi wungirije",
    name,
    bio: "Cares for members' wellbeing and coordinates the choir.",
    term,
  },
  {
    id: "secretary",
    role: "Secretary",
    roleRw: "Umunyamabanga",
    name,
    bio: "Keeps our records, letters and assembly minutes.",
    term,
  },
  {
    id: "treasurer",
    role: "Treasurer",
    roleRw: "Umubitsi",
    name,
    bio: "Looks after contributions and reports to the Assembly.",
    term,
  },
  {
    id: "prayer",
    role: "Prayer Leader",
    roleRw: "Umunyamasengesho",
    name,
    bio: "Leads prayer meetings, fasting and intercession.",
    term,
  },
  {
    id: "advisors",
    role: "Advisors",
    roleRw: "Abajyanama",
    name: "[NAMES]",
    bio: "Offer wisdom and perspective to the committee.",
    term,
  },
];

export const assemblies: Assembly[] = [
  {
    id: "ordinary",
    title: "Annual General Assembly",
    kind: "Ordinary",
    date: null,
    agenda: "Activity report, financial report, plan and budget, elections",
  },
];

export const team: TeamUser[] = [
  { id: "u1", name: "Legal Representative", role: "Full access", access: "Everything" },
  { id: "u2", name: "Deputy Representative", role: "Members", access: "Members, wellbeing, choir" },
  { id: "u3", name: "Secretary", role: "Content", access: "Content, assemblies" },
  { id: "u4", name: "Treasurer", role: "Finance", access: "Giving, contributions" },
  { id: "u5", name: "Prayer Leader", role: "Prayer", access: "Prayer Wall" },
  { id: "u6", name: "Advisors", role: "View only", access: "Read everything" },
  { id: "u7", name: "Media editor", role: "Media", access: "Gallery, testimonies, homepage" },
];

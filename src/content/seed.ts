import { events } from "./events";
import { albums, gallery } from "./gallery";
import { applications, giving, members, messages, subscribers } from "./giving";
import { assemblies, leaders, team } from "./leadership";
import { ministries } from "./ministries";
import { prayers } from "./prayers";
import { programmes } from "./programmes";
import { home, lights, site } from "./site";
import { testimonies } from "./testimonies";
import type { Content } from "./types";
import { words } from "./words";

export const seed: Content = {
  site,
  home,
  lights,
  ministries,
  programmes,
  events,
  albums,
  gallery,
  prayers,
  words,
  testimonies,
  leaders,
  giving,
  members,
  applications,
  assemblies,
  messages,
  subscribers,
  team,
  welfare: [],
  media: {},
  translations: {},
};

import {
  BookOpenText,
  CalendarDays,
  Church,
  Gavel,
  GraduationCap,
  HandCoins,
  HandHeart,
  House,
  Images,
  Languages,
  Mail,
  MessageSquareText,
  Mic,
  Settings,
  Orbit,
  UserCheck,
  UserCog,
  ScrollText,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { Area } from "@server/rbac";
import type { ViewerInfo } from "@/server-fns/content";

export interface AdminScreen {
  key: string;
  label: string;
  Icon: LucideIcon;
  /** The permission area that must be readable to see this screen (checked again on the server). */
  area: Area;
}

export const adminScreens = [
  { key: "homepage", label: "Homepage", Icon: House, area: "homepage" },
  { key: "constellation", label: "Constellation", Icon: Orbit, area: "constellation" },
  { key: "prayers", label: "Prayer Wall", Icon: HandHeart, area: "prayers" },
  { key: "words", label: "Word of the Week", Icon: BookOpenText, area: "words" },
  { key: "testimonies", label: "Testimonies", Icon: Mic, area: "testimonies" },
  { key: "programmes", label: "Programmes", Icon: GraduationCap, area: "programmes" },
  { key: "ministries", label: "Ministries", Icon: Church, area: "ministries" },
  { key: "events", label: "Events", Icon: CalendarDays, area: "events" },
  { key: "gallery", label: "Gallery & Media", Icon: Images, area: "gallery" },
  { key: "giving", label: "Giving", Icon: HandCoins, area: "giving" },
  { key: "members", label: "Members", Icon: Users, area: "members" },
  { key: "applications", label: "Applications", Icon: UserCheck, area: "applications" },
  { key: "leadership", label: "Leadership", Icon: UsersRound, area: "leadership" },
  { key: "assemblies", label: "Assemblies", Icon: Gavel, area: "assemblies" },
  { key: "messages", label: "Messages", Icon: MessageSquareText, area: "messages" },
  { key: "newsletter", label: "Newsletter", Icon: Mail, area: "newsletter" },
  { key: "translations", label: "Translations", Icon: Languages, area: "translations" },
  { key: "settings", label: "Settings", Icon: Settings, area: "settings" },
  { key: "users", label: "Users & Roles", Icon: UserCog, area: "users" },
  { key: "audit", label: "Audit log", Icon: ScrollText, area: "audit" },
] as const satisfies AdminScreen[];

export type ScreenKey = (typeof adminScreens)[number]["key"];

export const quickCreate: { to: ScreenKey; label: string; area: Area }[] = [
  { to: "events", label: "New event", area: "events" },
  { to: "words", label: "New word", area: "words" },
  { to: "testimonies", label: "New testimony", area: "testimonies" },
  { to: "gallery", label: "Add photos", area: "gallery" },
];

export const visibleScreens = (viewer: Pick<ViewerInfo, "permissions">) =>
  adminScreens.filter((s) => viewer.permissions[s.area].read);

const ROLE_LABELS: Record<string, string> = {
  legal_representative: "Legal Representative",
  deputy_representative: "Deputy Representative",
  secretary: "Secretary",
  treasurer: "Treasurer",
  prayer_leader: "Prayer Leader",
  advisor: "Advisor (read-only)",
  media_editor: "Media editor",
};
export const ROLE_KEYS = Object.keys(ROLE_LABELS);
export const roleName = (role: string) => ROLE_LABELS[role] ?? role;
export const roleLabel = (roles: string[]) => roles.map(roleName).join(", ") || "No role";

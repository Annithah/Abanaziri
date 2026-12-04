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
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export interface AdminScreen {
  key: string;
  label: string;
  Icon: LucideIcon;
}

export const adminScreens = [
  { key: "homepage", label: "Homepage", Icon: House },
  { key: "constellation", label: "Constellation", Icon: Orbit },
  { key: "prayers", label: "Prayer Wall", Icon: HandHeart },
  { key: "words", label: "Word of the Week", Icon: BookOpenText },
  { key: "testimonies", label: "Testimonies", Icon: Mic },
  { key: "programmes", label: "Programmes", Icon: GraduationCap },
  { key: "ministries", label: "Ministries", Icon: Church },
  { key: "events", label: "Events", Icon: CalendarDays },
  { key: "gallery", label: "Gallery & Media", Icon: Images },
  { key: "giving", label: "Giving", Icon: HandCoins },
  { key: "members", label: "Members", Icon: Users },
  { key: "applications", label: "Applications", Icon: UserCheck },
  { key: "leadership", label: "Leadership", Icon: UsersRound },
  { key: "assemblies", label: "Assemblies", Icon: Gavel },
  { key: "messages", label: "Messages", Icon: MessageSquareText },
  { key: "newsletter", label: "Newsletter", Icon: Mail },
  { key: "translations", label: "Translations", Icon: Languages },
  { key: "settings", label: "Settings", Icon: Settings },
  { key: "users", label: "Users & Roles", Icon: UserCog },
] as const satisfies AdminScreen[];

export type ScreenKey = (typeof adminScreens)[number]["key"];

export const quickCreate: { to: ScreenKey; label: string }[] = [
  { to: "events", label: "New event" },
  { to: "words", label: "New word" },
  { to: "testimonies", label: "New testimony" },
  { to: "gallery", label: "Add photos" },
];

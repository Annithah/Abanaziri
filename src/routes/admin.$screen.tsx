import { createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { adminScreens, type ScreenKey } from "@/components/admin/nav";
import {
  Events,
  Gallery,
  Ministries,
  Programmes,
  Testimonies,
  Words,
} from "@/components/admin/screens-content";
import {
  Applications,
  Assemblies,
  Leadership,
  Members,
  Messages,
  Newsletter,
  Prayers,
  UsersScreen,
} from "@/components/admin/screens-people";
import {
  ConstellationScreen,
  GivingScreen,
  Homepage,
  SettingsScreen,
  Translations,
} from "@/components/admin/screens-site";
import { Skeleton } from "@/components/site/ui";
import { useStore } from "@/lib/store";

const screens: Record<ScreenKey, () => ReactNode> = {
  homepage: Homepage,
  constellation: ConstellationScreen,
  prayers: Prayers,
  words: Words,
  testimonies: Testimonies,
  programmes: Programmes,
  ministries: Ministries,
  events: Events,
  gallery: Gallery,
  giving: GivingScreen,
  members: Members,
  applications: Applications,
  leadership: Leadership,
  assemblies: Assemblies,
  messages: Messages,
  newsletter: Newsletter,
  translations: Translations,
  settings: SettingsScreen,
  users: UsersScreen,
};

export const Route = createFileRoute("/admin/$screen")({
  loader: ({ params }) => {
    if (!adminScreens.some((s) => s.key === params.screen)) throw notFound();
  },
  component: AdminScreen,
});

function AdminScreen() {
  const { screen } = Route.useParams();
  const { ready } = useStore();
  const info = adminScreens.find((s) => s.key === screen);
  if (!info) return null;
  const Body = screens[info.key];
  return (
    <>
      <h1 className="display-2 mb-6">{info.label}</h1>
      {ready ? (
        <Body key={info.key} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton />
          <Skeleton />
        </div>
      )}
    </>
  );
}

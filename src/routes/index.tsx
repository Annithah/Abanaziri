import { createFileRoute } from "@tanstack/react-router";
import { HomeHero } from "@/components/home/hero";
import { homeSections } from "@/components/home/sections";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Abanaziri Ministry",
      "A family of believers rooted in Rwanda, planted in Australia and sent to the whole world. Worship, prayer, outreach and practical programmes from Yarrabilba, Queensland.",
    ),
  component: Home,
});

function Home() {
  const { content } = useStore();
  return (
    <>
      <HomeHero />
      {content.home.sections
        .filter((s) => s.visible)
        .map((s) => {
          const Section = homeSections[s.id];
          return <Section key={s.id} pattern={s.pattern} />;
        })}
    </>
  );
}

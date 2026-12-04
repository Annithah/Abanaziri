import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Constellation } from "@/components/patterns/constellation";
import { PrayerForm } from "@/components/prayer/post-form";
import { PrayerCard } from "@/components/prayer/prayer-card";
import { Btn, Card, Chip, Fact, LightsCounter, Photo, Skeleton } from "@/components/site/ui";
import { prayerCategories } from "@/content/prayers";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { currentWord } from "@/lib/words";

export const Route = createFileRoute("/prayer-wall")({
  head: () =>
    pageHead(
      "Prayer Wall",
      "Share a prayer, or pray for someone. Post openly, anonymously or privately to the prayer team.",
    ),
  component: PrayerWall,
});

function PrayerWall() {
  const { content, ready, t } = useStore();
  const [filter, setFilter] = useState("All");
  const [most, setMost] = useState(false);
  const shown = content.prayers.filter(
    (p) =>
      (p.status === "public" || p.status === "answered") &&
      (filter === "All" ||
        (filter === "Answered" ? p.status === "answered" : p.category === filter)),
  );
  if (most) shown.sort((a, b) => b.prayed - a.prayed);
  const word = currentWord(content.words);

  return (
    <>
      <section className="bg-deep text-ivory relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Constellation edge="top" />
        </div>
        <div className="wrap pt-44 pb-40 text-center lg:pt-56 lg:pb-52">
          <h1 className="font-display mx-auto max-w-4xl text-[clamp(2.75rem,1.6rem+4.6vw,5.25rem)] leading-[1.04] font-medium tracking-tight text-balance">
            {t("Carry one another's burdens")}
          </h1>
          <p className="text-gold-soft mt-4 text-lg font-semibold">Galatians 6:2</p>
          <LightsCounter className="text-ivory/85 mt-6 text-lg" />
        </div>
      </section>

      <section id="pray" className="relative z-10 -mt-24 scroll-mt-24 pb-16 lg:pb-24">
        <div className="wrap">
          <Card className="mx-auto max-w-3xl p-6 md:p-10">
            <PrayerForm />
          </Card>
        </div>
      </section>

      <section className="pb-16 lg:pb-24" aria-label="Prayers">
        <div className="3xl:max-w-[1600px] mx-auto max-w-[1264px] px-5 md:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter prayers">
              {["All", "Answered", ...prayerCategories].map((c) => (
                <Chip key={c} active={filter === c} onClick={() => setFilter(c)}>
                  {t(c)}
                </Chip>
              ))}
            </div>
            <label className="flex max-w-full items-center gap-2">
              <span className="text-muted-foreground">{t("Sort by")}</span>
              <select
                value={most ? "most" : "new"}
                onChange={(e) => setMost(e.target.value === "most")}
                className="bg-card border-input h-11 min-w-0 flex-1 rounded-full border px-4"
              >
                <option value="new">{t("Newest")}</option>
                <option value="most">{t("Most prayed for")}</option>
              </select>
            </label>
          </div>
          <div className="3xl:columns-4 gap-5 sm:columns-2 lg:columns-3" aria-busy={!ready}>
            {ready
              ? shown.map((p) => (
                  <div key={p.id} className="mb-5 break-inside-avoid">
                    <PrayerCard prayer={p} />
                  </div>
                ))
              : Array.from({ length: 6 }, (_, i) => (
                  <Skeleton
                    key={i}
                    className={i % 2 ? "mb-5 aspect-[1.5] w-full" : "mb-5 aspect-[1.15] w-full"}
                  />
                ))}
          </div>
          {ready && shown.length === 0 && (
            <p className="text-muted-foreground py-10 text-center">No prayers here yet.</p>
          )}
        </div>
      </section>

      <section className="pb-32 lg:pb-44">
        <div className="wrap grid items-center gap-10 md:grid-cols-[.8fr_1fr] lg:gap-20">
          <Photo name="prayer-hands" className="arch aspect-square" />
          <div className="grid justify-items-start gap-7">
            {word && (
              <blockquote>
                <p className="display-2">“{word.verse}”</p>
                <footer className="text-goldtext mt-3 font-semibold">{word.reference}</footer>
              </blockquote>
            )}
            <p>
              Prayer meetings: <Fact>[DAY & TIME TO CONFIRM]</Fact>
            </p>
            <Btn to="/contact" search={{ topic: "Request prayer" }} variant="outline" arrow>
              {t("Talk to someone")}
            </Btn>
          </div>
        </div>
      </section>

      <a
        href="#pray"
        className="bg-primary text-primary-foreground shadow-lift fixed right-4 bottom-24 z-40 flex h-14 items-center gap-2 rounded-full px-5 font-medium md:hidden"
      >
        <Plus className="size-5" aria-hidden /> {t("Prayer")}
      </a>
    </>
  );
}

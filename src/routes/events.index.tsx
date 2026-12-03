import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { Countdown } from "@/components/site/countdown";
import { DateBadge, EventCard, EventSkeleton } from "@/components/site/event-card";
import { Breadcrumb, PageHero } from "@/components/site/page-hero";
import { SubscribeBand } from "@/components/site/subscribe-band";
import { Btn, btnClass, Chip, Fact, Photo, photoZoom } from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import type { EventTag } from "@/content/types";
import { addToCalendar } from "@/lib/calendar";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/events/")({
  head: () =>
    pageHead(
      "Events",
      "Worship nights, outreach days, youth gatherings, concerts and the General Assembly of Abanaziri Ministry in Yarrabilba.",
    ),
  component: Events,
});

const tags: (EventTag | "All")[] = [
  "All",
  "Worship",
  "Outreach",
  "Youth",
  "Programmes",
  "Assembly",
];

const memories: { photo: PhotoName; title: string }[] = [
  { photo: "clapping-hands", title: "Praise" },
  { photo: "shared-meal", title: "Around the table" },
  { photo: "drummers", title: "The drums" },
  { photo: "women-white", title: "After the service" },
  { photo: "traditional-dress", title: "Thanksgiving" },
  { photo: "children-clapping", title: "The little ones" },
];

function Events() {
  const { content, ready, t } = useStore();
  const [tag, setTag] = useState<EventTag | "All">("All");
  const [query, setQuery] = useState("");
  const featured = content.events.find((e) => e.featured) ?? content.events[0];
  const assembly = content.events.find((e) => e.tag === "Assembly");
  const assemblyDate = assembly?.date;
  const shown = content.events.filter(
    (e) =>
      (tag === "All" || e.tag === tag) &&
      `${e.title} ${e.summary}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <PageHero photo="choir-evening" className="min-h-[24rem] lg:min-h-[33rem]" position="50% 30%">
        <div className="wrap flex min-h-[24rem] flex-col justify-center pt-20 lg:min-h-[33rem]">
          <h1 className="font-display text-[clamp(3rem,2rem+4vw,5rem)] leading-none font-medium">
            {t("Events")}
          </h1>
          <Breadcrumb current="Events" className="mt-4" />
        </div>
      </PageHero>

      <div className="bg-background relative z-10 rounded-b-[2.5rem] pb-16 md:rounded-b-[3.5rem] lg:pb-24">
        {featured && (
          <section className="wrap pt-12 lg:pt-20" aria-label="Next event">
            <div className="bg-card rounded-panel shadow-card grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
              <div className="relative min-h-72">
                <Photo name="men-clapping-worship" className="absolute inset-0" eager />
                <DateBadge date={featured.date} className="absolute top-5 left-5 size-16" />
              </div>
              <div className="p-6 md:p-10">
                <p className="text-link font-semibold">{t("Next gathering")}</p>
                <h2 className="display-2 mt-1">{t(featured.title)}</h2>
                <p className="mt-3">{featured.summary}</p>
                <p className="text-muted-foreground mt-3 mb-6">
                  {featured.date ? (
                    new Date(featured.date).toLocaleString("en-AU", {
                      dateStyle: "full",
                      timeStyle: "short",
                    })
                  ) : (
                    <Fact>[DATE & TIME TO CONFIRM]</Fact>
                  )}
                </p>
                <Countdown date={featured.date} />
                <Btn to="/events/$id" params={{ id: featured.id }} arrow className="mt-7">
                  {t("RSVP")}
                </Btn>
              </div>
            </div>
          </section>
        )}

        <section className="wrap pt-14 lg:pt-20" aria-label="All events">
          <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter events">
              {tags.map((x) => (
                <Chip key={x} active={tag === x} onClick={() => setTag(x)}>
                  {t(x)}
                </Chip>
              ))}
            </div>
            <label className="relative w-full sm:w-64">
              <span className="sr-only">Search events</span>
              <Search
                className="text-muted-foreground absolute top-1/2 left-4 size-4.5 -translate-y-1/2"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="border-input bg-card placeholder:text-muted-foreground h-11 w-full rounded-full border pr-4 pl-11"
              />
            </label>
          </div>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" aria-busy={!ready}>
            {ready
              ? shown.map((e) => (
                  <li key={e.id}>
                    <EventCard event={e} />
                  </li>
                ))
              : Array.from({ length: 6 }, (_, i) => (
                  <li key={i}>
                    <EventSkeleton />
                  </li>
                ))}
          </ul>
          {ready && shown.length === 0 && (
            <p className="text-muted-foreground py-10 text-center">
              Nothing here yet. Try another filter.
            </p>
          )}
        </section>

        {assembly && (
          <section className="wrap pt-16 lg:pt-24">
            <div className="bg-band rounded-panel relative isolate overflow-hidden p-7 md:p-12">
              <div className="text-link absolute inset-0 -z-10">
                <CrossGrid className="opacity-70" />
              </div>
              <div className="grid items-end gap-7 md:grid-cols-[1.6fr_1fr]">
                <div>
                  <h2 className="display-2">{t("General Assembly")}</h2>
                  <p className="lead mt-3 max-w-xl">
                    Once a year all members gather to review our work, approve the plan and budget,
                    and elect leaders. Invitations go out at least 30 days before.
                  </p>
                </div>
                <div className="md:text-right">
                  {assemblyDate ? (
                    <button
                      type="button"
                      className={btnClass("deep")}
                      onClick={() => addToCalendar(assembly, assemblyDate)}
                    >
                      {t("Add to calendar")}
                    </button>
                  ) : (
                    <Btn to="/events/$id" params={{ id: assembly.id }} variant="deep" arrow>
                      See the details
                    </Btn>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="pt-16 lg:pt-24">
          <div className="wrap flex flex-wrap items-end justify-between gap-4">
            <h2 className="display-2">{t("Moments we remember")}</h2>
            <Btn to="/gallery" variant="outline" arrow>
              {t("Gallery")}
            </Btn>
          </div>
          <ul className="no-scrollbar mt-8 flex gap-4 overflow-x-auto px-[max(1.25rem,calc((100vw-1200px)/2))]">
            {memories.map((m, i) => (
              <li key={m.photo} className="shrink-0">
                <Link to="/gallery" className="group block">
                  <Photo
                    name={m.photo}
                    decorative
                    className={cn("h-64 w-52", i % 2 ? "rounded-full" : "rounded-card")}
                    imgClassName={photoZoom}
                    sizes="220px"
                  />
                  <span className="mt-3 block text-center font-medium">{m.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <SubscribeBand />
    </>
  );
}

import { createFileRoute, notFound } from "@tanstack/react-router";
import { CalendarPlus, Clock, MapPin } from "lucide-react";
import { Countdown } from "@/components/site/countdown";
import { EventCard } from "@/components/site/event-card";
import { Breadcrumb, PageHero } from "@/components/site/page-hero";
import { RsvpForm } from "@/components/site/rsvp-form";
import { Card, Fact } from "@/components/site/ui";
import { events } from "@/content/events";
import { addToCalendar } from "@/lib/calendar";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/events/$id")({
  loader: ({ params }) => {
    const found = events.find((e) => e.id === params.id);
    return { title: found?.title, summary: found?.summary };
  },
  head: ({ loaderData }) =>
    pageHead(loaderData?.title ?? "Event", loaderData?.summary ?? "A gathering of the ministry."),
  component: EventPage,
});

function EventPage() {
  const { id } = Route.useParams();
  const { content, ready, t } = useStore();
  const event = content.events.find((e) => e.id === id);
  if (!event) {
    if (ready) throw notFound();
    return <div className="min-h-screen" />;
  }
  const { date } = event;
  const others = content.events.filter((e) => e.id !== id).slice(0, 3);

  return (
    <>
      <PageHero photo={event.photo} className="flex min-h-[28rem] items-end lg:min-h-[38rem]">
        <div className="wrap w-full pt-32 pb-12 lg:pb-16">
          <Breadcrumb current={event.title} />
          <h1 className="font-display mt-4 max-w-4xl text-[clamp(2.75rem,1.8rem+4vw,5.25rem)] leading-[1.03] font-medium">
            {t(event.title)}
          </h1>
          <p className="lead mt-4 max-w-xl">{event.summary}</p>
        </div>
      </PageHero>

      <section className="section-y">
        <div className="wrap grid gap-12 md:grid-cols-[1.35fr_1fr] lg:gap-20">
          <div>
            <dl className="border-border grid gap-5 border-b pb-8">
              <div className="flex gap-4">
                <Clock className="text-gold mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden />
                <div>
                  <dt className="sr-only">When</dt>
                  <dd className="text-lg font-medium">
                    {date ? (
                      new Date(date).toLocaleString("en-AU", {
                        dateStyle: "full",
                        timeStyle: "short",
                      })
                    ) : (
                      <Fact>[DATE & TIME TO CONFIRM]</Fact>
                    )}
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <MapPin
                  className="text-gold mt-0.5 size-6 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <div>
                  <dt className="sr-only">Where</dt>
                  <dd className="text-lg font-medium">
                    <Fact>{event.place}</Fact>
                  </dd>
                </div>
              </div>
              {date && (
                <button
                  type="button"
                  onClick={() => addToCalendar(event, date)}
                  className="text-link flex min-h-11 items-center gap-4 justify-self-start font-medium underline underline-offset-4"
                >
                  <CalendarPlus className="text-gold size-6" strokeWidth={1.5} aria-hidden />
                  {t("Add to calendar")}
                </button>
              )}
            </dl>
            <h2 className="display-2 mt-10">{t("What to expect")}</h2>
            <div className="mt-5 grid gap-4">
              {event.details.map((d, i) => (
                <p key={i} className={i === 0 ? "lead" : ""}>
                  {d}
                </p>
              ))}
            </div>
            <div className="mt-9">
              <Countdown date={date} />
            </div>
          </div>
          <Card className="self-start p-6 md:sticky md:top-28 md:p-8">
            <h2 className="display-3 mb-5">{t("Save your place")}</h2>
            <RsvpForm event={event} />
          </Card>
        </div>
      </section>

      <section className="pb-32 lg:pb-44">
        <div className="wrap">
          <h2 className="display-2 mb-9">{t("More events")}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((e, i) => (
              <li key={e.id} className={i === 2 ? "sm:max-lg:hidden" : ""}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

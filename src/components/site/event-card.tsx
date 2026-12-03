import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { MinistryEvent } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { cardHover, Fact, Photo, photoZoom, Skeleton } from "./ui";

/** Compact glass badge: day over month, or a small "soon" until the date is confirmed. */
export function DateBadge({ date, className }: { date: string | null; className?: string }) {
  const d = date ? new Date(date) : null;
  return (
    <div
      className={cn(
        "glass grid size-14 place-content-center rounded-2xl text-center text-white",
        className,
      )}
    >
      {d ? (
        <time dateTime={date ?? undefined}>
          <span className="font-display block text-xl leading-5 font-medium">{d.getDate()}</span>
          <span className="text-xs font-semibold uppercase">
            {d.toLocaleDateString("en-AU", { month: "short" })}
          </span>
        </time>
      ) : (
        <span title="Date to confirm">
          <span className="font-display block text-xl leading-5" aria-hidden>
            –
          </span>
          <span className="text-xs font-semibold uppercase">Soon</span>
          <span className="sr-only">Date to confirm</span>
        </span>
      )}
    </div>
  );
}

export function EventCard({ event }: { event: MinistryEvent }) {
  const { t } = useStore();
  return (
    <Link
      to="/events/$id"
      params={{ id: event.id }}
      className={cn(cardHover, "rounded-card hover:bg-card block h-full pb-5")}
    >
      <div className="relative">
        <Photo
          name={event.photo}
          position="50% 25%"
          decorative
          className="rounded-card aspect-[1.3]"
          imgClassName={photoZoom}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw"
        />
        <DateBadge date={event.date} className="absolute top-4 left-4" />
        <span className="bg-gold text-deep absolute right-4 bottom-4 translate-y-3 rounded-full px-4 py-2 text-sm font-semibold opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          RSVP →
        </span>
      </div>
      <div className="px-4 pt-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="bg-primary text-primary-foreground rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide uppercase">
            {event.tag}
          </span>
          <span className="text-muted-foreground">
            {event.date ? (
              new Date(event.date).toLocaleDateString("en-AU", { dateStyle: "medium" })
            ) : (
              <Fact>[DATE TO CONFIRM]</Fact>
            )}
          </span>
        </div>
        <h3 className="display-3 mt-2.5">{t(event.title)}</h3>
        <p className="text-muted-foreground mt-2 flex items-start gap-2 text-[.9375rem]">
          <MapPin className="text-gold mt-1 size-4 shrink-0" aria-hidden />
          <span>
            <Fact>{event.place}</Fact>
          </span>
        </p>
      </div>
    </Link>
  );
}

export function EventSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[1.3]" />
      <div className="grid gap-3 px-4 pt-5">
        <Skeleton shape="pill" />
        <Skeleton shape="line" className="h-7 w-4/5" />
        <Skeleton shape="line" className="w-3/5" />
      </div>
    </div>
  );
}

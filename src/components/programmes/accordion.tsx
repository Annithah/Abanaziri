import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { ImigongoFill } from "@/components/patterns/imigongo-band";
import { Photo } from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Item {
  key: string;
  title: string;
  text: string;
  photo: PhotoName;
  link: Pick<LinkProps, "to" | "params" | "hash" | "search">;
}

export function ProgrammeAccordion() {
  const { content, t } = useStore();
  const items: Item[] = [
    ...content.programmes
      .filter((p) => p.published)
      .map((p): Item => ({
        key: p.slug,
        title: p.title,
        text: p.summary,
        photo: p.photo,
        link: { to: "/programmes/$slug", params: { slug: p.slug } },
      })),
    {
      key: "involved",
      title: "Get Involved",
      text: "Mentor, tutor or drive someone to class. An hour a week changes a lot.",
      photo: "women-embrace",
      link: { to: "/ministries", hash: "find-your-place" },
    },
    {
      key: "partner",
      title: "Partner With Us",
      text: "Schools, churches and organisations: let's plan something that lasts.",
      photo: "two-women-talking",
      link: { to: "/contact", search: { topic: "Partner with a programme" } },
    },
  ];
  const [open, setOpen] = useState("teen-mothers-back-to-school");
  const current = items.some((i) => i.key === open) ? open : items[0]?.key;

  return (
    <ul className="flex flex-col gap-3 lg:h-[28rem] lg:flex-row lg:gap-5 3xl:h-[36rem]">
      {items.map((item, i) => {
        const active = item.key === current;
        const number = String(i + 1).padStart(2, "0");
        return (
          <li
            key={item.key}
            onMouseEnter={() => setOpen(item.key)}
            className={cn(
              "rounded-card bg-muted relative isolate min-w-0 overflow-hidden transition-[flex-grow,height] duration-[400ms] ease-out max-lg:w-full lg:basis-[5.25rem]",
              active ? "h-[25rem] lg:h-full lg:grow" : "h-[4.5rem] lg:h-full lg:grow-0",
            )}
          >
            <ImigongoFill className="text-link absolute inset-0 -z-20 opacity-[.12]" />
            <div
              className={cn(
                "bg-deep absolute inset-0 -z-10 transition-opacity duration-[400ms]",
                active ? "opacity-100" : "opacity-0",
              )}
            >
              <Photo name={item.photo} decorative className="absolute inset-0" />
              <div className="from-deep via-deep/55 absolute inset-0 bg-linear-to-t to-transparent" />
            </div>
            <button
              type="button"
              aria-expanded={active}
              onClick={() => setOpen(item.key)}
              onFocus={() => setOpen(item.key)}
              className="absolute inset-0 text-left outline-offset-[-4px]"
            >
              <span
                className={cn(
                  "absolute text-lg font-medium whitespace-nowrap transition-opacity duration-200 max-lg:top-1/2 max-lg:left-20 max-lg:-translate-y-1/2 lg:bottom-28 lg:left-1/2 lg:-translate-x-1/2 lg:rotate-180 lg:[writing-mode:vertical-rl] max-sm:text-base",
                  item.title.length > 30 &&
                    "max-lg:max-w-[15rem] max-lg:leading-5 max-lg:whitespace-normal lg:text-base",
                  active && "opacity-0",
                )}
              >
                {t(item.title)}
              </span>
              <span
                className={cn(
                  "absolute grid size-14 place-items-center rounded-full text-lg font-semibold transition-colors max-lg:size-12 lg:bottom-5 lg:left-3.5",
                  active
                    ? "text-deep bg-white max-lg:bottom-5 max-lg:left-5"
                    : "bg-card max-lg:top-3 max-lg:left-4",
                )}
              >
                {number}
              </span>
            </button>
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-24 px-5 text-white transition-opacity lg:min-w-[30rem] lg:px-7",
                active ? "opacity-100 delay-200 duration-300" : "invisible opacity-0 duration-100",
              )}
            >
              <h3 className="display-2 max-w-md">{t(item.title)}</h3>
              <p className="mt-2 max-w-md">{item.text}</p>
            </div>
            {active && (
              <Link
                {...item.link}
                aria-label={`Open ${item.title}`}
                className="bg-gold text-deep hover:bg-gold-soft absolute right-5 bottom-5 grid size-14 place-items-center rounded-full transition-transform hover:scale-105"
              >
                <ArrowUpRight className="size-6" aria-hidden />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

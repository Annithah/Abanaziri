import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Chapter } from "@/components/ministries/chapters";
import { FindYourPlace } from "@/components/ministries/quiz";
import { CrossIcon } from "@/components/patterns/mark";
import { Duotone } from "@/components/site/ui";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ministries")({
  head: () =>
    pageHead(
      "Ministries",
      "Eight ways to serve: evangelism, worship, prayer, training, youth and recovery, care, unity and members' wellbeing.",
    ),
  component: Ministries,
});

function Ministries() {
  const { content, t } = useStore();
  const list = content.ministries.filter((m) => m.published);
  const ids = list.map((m) => m.id).join();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(ids.split(",").indexOf(e.target.id));
        }
      },
      { rootMargin: "-45% -45% -45% -45%" },
    );
    ids.split(",").forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);

  return (
    <>
      <section className="bg-deep text-ivory relative isolate flex min-h-[34rem] items-end overflow-hidden lg:min-h-[min(50rem,92svh)]">
        <Duotone name="hands-open-prayer" decorative eager sizes="100vw" className="-z-20" />
        <div className="from-deep via-deep/70 to-deep/30 absolute inset-0 -z-10 bg-linear-to-t" />
        <div className="wrap w-full pt-36 pb-16 lg:pb-20">
          <h1 className="font-display animate-rise relative w-fit text-[clamp(3rem,1.6rem+6vw,6.5rem)] leading-[1.02] font-medium tracking-tight">
            {t("Many gifts, one body")}
            <span
              className="script text-gold block text-right text-[.95em] leading-[.6] md:pr-4"
              lang="rw"
            >
              Imirimo
            </span>
          </h1>
          <p className="lead mt-8 max-w-md">Find where God is calling you to serve.</p>
          <nav aria-label="Ministries on this page" className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {list.map((m) => (
                <li key={m.id}>
                  <a
                    href={`#${m.id}`}
                    className="glass hover:bg-gold hover:text-deep inline-flex min-h-11 items-center rounded-full px-4.5 font-medium transition-colors"
                  >
                    {t(m.title)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <div className="section-y mx-auto max-w-[1264px] lg:grid lg:grid-cols-[15rem_1fr] lg:gap-14 lg:px-8">
        <nav aria-label="Chapters" className="max-lg:hidden">
          <div className="sticky top-32 flex gap-5">
            <svg viewBox="0 0 34 420" className="h-[26.25rem] w-8 shrink-0" aria-hidden>
              <path
                d="M6 416C34 320 32 130 22 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-border"
              />
              <path
                d="M6 416C34 320 32 130 22 26"
                pathLength={1}
                strokeDasharray="1"
                style={{ strokeDashoffset: 1 - (active + 1) / list.length }}
                fill="none"
                stroke="#C9A13B"
                strokeWidth="3"
                className="transition-[stroke-dashoffset] duration-700"
              />
              <path
                d="M19 0h6v7h7v6h-7v12h-6V13h-7V7h7z"
                fill="#C9A13B"
                opacity={active === list.length - 1 ? 1 : 0.35}
              />
            </svg>
            <ol className="flex flex-col justify-between">
              {list.map((m, i) => (
                <li key={m.id}>
                  <a
                    href={`#${m.id}`}
                    aria-current={active === i ? "true" : undefined}
                    className={cn(
                      "flex min-h-11 items-center leading-5 transition-colors",
                      active === i
                        ? "text-link text-lg font-semibold"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t(m.title)}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className="min-w-0">
          <div className="sticky top-20 z-20 mb-3 flex gap-1 px-5 lg:hidden" aria-hidden>
            {list.map((m, i) => (
              <span
                key={m.id}
                className={cn("h-1 flex-1 rounded-full", i <= active ? "bg-gold" : "bg-border")}
              />
            ))}
          </div>
          <div className="no-scrollbar max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:gap-3 max-lg:overflow-x-auto max-lg:px-5 lg:grid lg:gap-10">
            {list.map((m) => (
              <section
                key={m.id}
                id={m.id}
                aria-label={m.title}
                className="rounded-panel max-lg:bg-card max-lg:w-full max-lg:shrink-0 max-lg:snap-center max-lg:overflow-hidden lg:scroll-mt-24 lg:overflow-hidden"
              >
                <Chapter m={m} />
              </section>
            ))}
          </div>
          <p className="text-muted-foreground mt-5 flex items-center justify-center gap-2 text-[.9375rem] lg:hidden">
            <CrossIcon className="text-gold size-3" /> Swipe for the next ministry
          </p>
        </div>
      </div>

      <FindYourPlace />
    </>
  );
}

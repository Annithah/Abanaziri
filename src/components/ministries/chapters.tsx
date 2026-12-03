import { Pause, Play } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ArcWaveform, clock, usePlayer } from "@/components/home/voices";
import { Constellation } from "@/components/patterns/constellation";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { ImigongoBand } from "@/components/patterns/imigongo-band";
import { CrossIcon } from "@/components/patterns/mark";
import { RisingField } from "@/components/patterns/rising-field";
import { PrayerMini } from "@/components/site/prayer-mini";
import { Btn, CrossList, Duotone, Fact, Photo, type BtnVariant } from "@/components/site/ui";
import type { Ministry } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface ChapterProps {
  m: Ministry;
}

function Heading({ m, className }: ChapterProps & { className?: string }) {
  const { t, lang } = useStore();
  return (
    <header className={className}>
      <h2 className="display-2">{t(m.title)}</h2>
      {lang === "en" && (
        <p className="mt-1 text-lg opacity-85" lang="rw">
          {m.titleRw}
        </p>
      )}
    </header>
  );
}

/** Phones show the first paragraph and open the rest on request, like a story card. */
function Purpose({ m, className }: ChapterProps & { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("grid content-start gap-4", className)}>
      {m.purpose.map((p, i) => (
        <p
          key={i}
          className={cn(i === 0 ? "lead" : "opacity-90", i > 0 && !open && "max-lg:hidden")}
        >
          {p}
        </p>
      ))}
      {m.purpose.length > 1 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-11 justify-self-start font-medium underline underline-offset-4 lg:hidden"
        >
          Read more
        </button>
      )}
    </div>
  );
}

function Join({ m, variant = "primary" }: ChapterProps & { variant?: BtnVariant }) {
  const { t } = useStore();
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
      <Btn to="/contact" search={{ topic: `Join ${m.title}` }} variant={variant} arrow>
        {t("Join this ministry")}
      </Btn>
      <p className="grid gap-1 text-[.9375rem]">
        <span>
          When we meet: <Fact>{m.meets}</Fact>
        </span>
        <span>
          Contact: <Fact>{m.contact}</Fact>
        </span>
      </p>
    </div>
  );
}

const pad = "p-6 pt-8 md:p-10 lg:p-12";

function Evangelism({ m }: ChapterProps) {
  return (
    <div className="bg-deep text-ivory relative isolate h-full">
      <div className="relative h-64 overflow-hidden lg:h-[26rem]">
        <Duotone name={m.photo} sizes="900px" light="#5b9aa3" />
        <Constellation edge="all" />
        <div className="from-deep absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t to-transparent" />
        <Heading m={m} className="absolute bottom-4 left-6 md:left-10 lg:left-12" />
      </div>
      <div className={cn(pad, "grid gap-8 pt-4 lg:grid-cols-[1.4fr_1fr] lg:pt-6")}>
        <Purpose m={m} />
        <CrossList items={m.activities} className="content-start" />
        <div className="lg:col-span-2 lg:-mt-6">
          <Join m={m} variant="gold" />
        </div>
      </div>
    </div>
  );
}

function Worship({ m }: ChapterProps) {
  const { playing, at, progress, toggle } = usePlayer(30);
  return (
    <div className="relative isolate h-full overflow-hidden bg-[#0a2226] text-ivory">
      <div className="text-gold absolute inset-0 -z-10">
        <RisingField />
      </div>
      <div className={cn(pad, "grid gap-10 lg:grid-cols-[1fr_16rem]")}>
        <div>
          <Heading m={m} />
          <Purpose m={m} className="mt-6" />
          <CrossList items={m.activities} className="mt-7 grid-cols-2" />
        </div>
        <Photo
          name={m.photo}
          className="rounded-full max-lg:order-first max-lg:h-52 lg:aspect-[1/2]"
          position="40% 50%"
        />
        <div className="glass rounded-card p-5 lg:col-span-2">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause choir song" : "Play choir song"}
              className="bg-gold text-deep grid size-14 shrink-0 place-items-center rounded-full"
            >
              {playing ? <Pause aria-hidden /> : <Play className="ml-0.5" aria-hidden />}
            </button>
            <span className="font-medium">[CHOIR SONG TO UPLOAD]</span>
            <ArcWaveform
              progress={progress}
              playing={playing}
              seed={7}
              className="hidden flex-1 sm:block"
            />
            <span className="ml-auto tabular-nums">{clock(at)}</span>
          </div>
        </div>
        <div className="lg:col-span-2 lg:-mt-10">
          <Join m={m} variant="gold" />
        </div>
      </div>
    </div>
  );
}

function Prayer({ m }: ChapterProps) {
  return (
    <div
      className={cn(
        pad,
        "grid h-full items-center gap-8 lg:grid-cols-[17rem_1fr] lg:gap-14 lg:px-0",
      )}
    >
      <Photo name={m.photo} className="arch h-56 w-full lg:aspect-[1/1.9] lg:h-auto" />
      <div>
        <Heading m={m} />
        <Purpose m={m} className="mt-5" />
        <CrossList items={m.activities} className="my-7 sm:grid-cols-2" />
        <div className="max-lg:hidden">
          <PrayerMini />
        </div>
        <Join m={m} variant="outline" />
      </div>
    </div>
  );
}

function Training({ m }: ChapterProps) {
  return (
    <div className="bg-tint relative isolate h-full overflow-hidden">
      <div className="text-link absolute inset-0 -z-10">
        <CrossGrid className="opacity-60" />
      </div>
      <div className={pad}>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-12">
          <div>
            <Heading m={m} />
            <Photo name={m.photo} className="rounded-card mt-6 aspect-[1.5] lg:aspect-square" />
          </div>
          <Purpose m={m} className="lg:pt-24" />
        </div>
        <ol className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {m.activities.map((a, i) => (
            <li
              key={a}
              className="bg-card rounded-card shadow-card flex min-h-32 flex-col justify-between p-5 lg:min-h-40"
            >
              <span className="font-display text-goldtext text-2xl">{i + 1}</span>
              <span className="leading-5 font-medium">{a}</span>
            </li>
          ))}
        </ol>
        <Join m={m} />
      </div>
    </div>
  );
}

function Youth({ m }: ChapterProps) {
  return (
    <div className="bg-gold text-deep relative isolate h-full overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <RisingField />
      </div>
      <div className={pad}>
        <div className="grid grid-cols-3 grid-rows-2 gap-3 max-lg:h-64 lg:h-[26rem]">
          <Photo name={m.photo} className="rounded-card col-span-2 row-span-2" />
          <Photo name="young-men-friends" className="rounded-full" sizes="280px" />
          <Photo name="young-man-smiling" className="rounded-card" sizes="280px" />
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
          <div>
            <Heading m={m} />
            <Purpose m={m} className="mt-5" />
          </div>
          <div>
            <dl className="mb-7 flex gap-8">
              {["young people mentored", "youth nights held"].map((label) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-[.9375rem] leading-5">{label}</dt>
                  <dd className="font-display text-4xl">[00]</dd>
                </div>
              ))}
            </dl>
            <ul className="grid gap-2.5 font-medium">
              {m.activities.map((a) => (
                <li key={a} className="flex gap-3">
                  <CrossIcon className="mt-1.5 size-3.5" /> {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Join m={m} variant="deep" />
      </div>
    </div>
  );
}

function Care({ m }: ChapterProps) {
  return (
    <div className={cn(pad, "grid h-full gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:px-0")}>
      <div className="flex items-start gap-3 max-lg:h-60">
        <Photo
          name={m.photo}
          className="rounded-card h-full flex-1 lg:aspect-[1/1.6] lg:h-auto"
          sizes="280px"
        />
        <div className="grid h-full flex-1 gap-3 lg:mt-16 lg:h-auto">
          <Photo name="shared-meal" className="rounded-card lg:aspect-square" sizes="280px" />
          <Photo
            name="woman-garden-smiling"
            className="rounded-card lg:aspect-[1/1.3]"
            sizes="280px"
          />
        </div>
      </div>
      <div>
        <Heading m={m} />
        <Purpose m={m} className="mt-5" />
        <CrossList items={m.activities} className="mt-7" />
        <Join m={m} />
      </div>
    </div>
  );
}

function Unity({ m }: ChapterProps) {
  return (
    <div className="bg-card h-full overflow-hidden">
      <ImigongoBand className="text-primary pt-5" />
      <div className={cn(pad, "text-center")}>
        <Heading m={m} />
        <Photo
          name={m.photo}
          className="mx-auto my-8 h-52 w-full rounded-full lg:h-72"
          sizes="860px"
        />
        <Purpose m={m} className="mx-auto max-w-2xl max-lg:justify-items-center" />
        <ul className="mt-7 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {m.activities.map((a) => (
            <li key={a} className="flex items-center gap-2.5">
              <CrossIcon className="text-gold size-3.5" /> {a}
            </li>
          ))}
        </ul>
        <div className="flex justify-center text-left">
          <Join m={m} />
        </div>
      </div>
      <ImigongoBand className="text-primary pb-5" />
    </div>
  );
}

function Wellbeing({ m }: ChapterProps) {
  return (
    <div className="bg-band grid h-full lg:grid-cols-[1.25fr_1fr]">
      <div className={pad}>
        <Heading m={m} />
        <Purpose m={m} className="mt-5" />
        <ul className="mt-7 grid gap-2">
          {m.activities.map((a) => (
            <li
              key={a}
              className="bg-card flex items-center gap-4 rounded-full px-5 py-3 font-medium"
            >
              <span className="bg-gold text-deep grid size-7 place-items-center rounded-full">
                <CrossIcon className="size-3.5" />
              </span>
              {a}
            </li>
          ))}
        </ul>
        <Join m={m} />
      </div>
      <Photo name={m.photo} className="min-h-60 max-lg:order-first" />
    </div>
  );
}

const layouts: Record<string, (p: ChapterProps) => ReactNode> = {
  evangelism: Evangelism,
  worship: Worship,
  prayer: Prayer,
  training: Training,
  youth: Youth,
  care: Care,
  unity: Unity,
  wellbeing: Wellbeing,
};

/** Each ministry has its own composition. New ministries added in the admin use the calm one. */
export function Chapter({ m }: ChapterProps) {
  const Layout = layouts[m.id] ?? Wellbeing;
  return <Layout m={m} />;
}

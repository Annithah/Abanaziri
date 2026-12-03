import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenText,
  HandHeart,
  Handshake,
  HeartPulse,
  Megaphone,
  Music4,
  Pause,
  Play,
  Sprout,
  Volume2,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { ImigongoBand, ImigongoFill } from "@/components/patterns/imigongo-band";
import { CrossIcon } from "@/components/patterns/mark";
import { RisingField } from "@/components/patterns/rising-field";
import { EventCard, EventSkeleton } from "@/components/site/event-card";
import { PatternLayer } from "@/components/site/pattern-layer";
import {
  ArchImage,
  Btn,
  cardHover,
  Eyebrow,
  LightsCounter,
  Photo,
  photoZoom,
  Reveal,
  SectionHeading,
} from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import { scripture } from "@/content/site";
import type { HomeSectionId, PatternKind } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { currentWord, pastWords } from "@/lib/words";
import { ArcWaveform, clock, usePlayer, VoiceCard } from "./voices";

interface SectionProps {
  pattern: PatternKind;
}

function Scripture({ pattern }: SectionProps) {
  return (
    <section className="section-y relative">
      <Reveal className="wrap text-center">
        <CrossIcon className="text-gold size-9" />
        <blockquote className="font-display mx-auto mt-8 max-w-4xl text-[clamp(1.9rem,1.2rem+3vw,3.75rem)] leading-[1.16] font-medium text-balance">
          {scripture.text.split(" ").map((word, i) => (
            <span
              key={i}
              className="in-[.in]:opacity-100 opacity-10 transition-opacity duration-700"
              style={{ transitionDelay: `${200 + i * 110}ms` }}
            >
              {word}{" "}
            </span>
          ))}
        </blockquote>
        <p className="eyebrow text-goldtext mt-7">{scripture.reference}</p>
        <p className="lead text-link mt-3" lang="rw">
          {scripture.rw}
        </p>
      </Reveal>
      {pattern === "imigongo" ? (
        <ImigongoBand className="text-primary mt-14 opacity-80 lg:mt-20" />
      ) : (
        <PatternLayer kind={pattern} />
      )}
    </section>
  );
}

function Who({ pattern }: SectionProps) {
  const { t } = useStore();
  return (
    <section className="relative isolate pb-16 lg:pb-24">
      <PatternLayer kind={pattern} />
      <div className="wrap grid items-center gap-12 md:grid-cols-[.85fr_1fr] lg:gap-20">
        <Reveal className="relative mr-10 md:mr-6">
          <ArchImage name="woman-praying-headwrap" position="58% 50%" />
          <Photo
            name="bible-study-circle"
            className="border-background absolute -right-10 bottom-10 aspect-square w-2/5 rounded-full border-8"
            sizes="220px"
          />
        </Reveal>
        <div>
          <SectionHeading eyebrow="Our story · Abo turi" title={t("Who we are")} />
          <Reveal className="mt-7 grid gap-5">
            <p className="lead">
              Abanaziri Ministry is a Christian family rooted in the Rwandan community and planted
              in Australia. Like the Nazirites of Scripture, we believe God still calls people to be
              set apart: not to live apart from the world, but to carry His love into it.
            </p>
            <p className="text-muted-foreground">
              From our home in Yarrabilba we gather to pray, to worship through song and dance, and
              to teach the Word. We go out to share the gospel. We walk with young people facing
              drugs, stand beside families in hardship, and work for unity where we live.
            </p>
            <p className="text-muted-foreground">
              It all grows from one conviction: when a person meets Christ, their whole life is
              restored, and they are equipped "for every good work."
            </p>
          </Reveal>
          <Btn to="/about" variant="outline" arrow className="mt-8">
            {t("Our story")}
          </Btn>
        </div>
      </div>
    </section>
  );
}

interface Tile {
  title: string;
  text: string;
  Icon: LucideIcon;
  span: string;
  photo?: PhotoName;
  position?: string;
  tone?: string;
  pattern?: ReactNode;
}

const tiles: Tile[] = [
  {
    title: "Evangelism",
    text: "Sharing the Good News inside our church and far beyond its walls.",
    Icon: Megaphone,
    photo: "preaching-open-bible",
    span: "lg:row-span-2",
  },
  {
    title: "Worship & Praise",
    text: "Glorifying God through song and dance, in the rhythms we grew up with.",
    Icon: Music4,
    photo: "choir-robes",
    span: "sm:col-span-2 lg:row-span-2",
  },
  {
    title: "Training evangelists",
    text: "Helping believers share their faith with confidence.",
    Icon: BookOpenText,
    tone: "bg-teal text-white",
    span: "",
  },
  {
    title: "Helping those in need",
    text: "Practical care for people in a hard season.",
    Icon: HandHeart,
    tone: "bg-band text-foreground",
    span: "",
  },
  {
    title: "Unity & reconciliation",
    text: "Building peace, story by story, in the community where we live.",
    Icon: Handshake,
    tone: "bg-card text-foreground border border-border",
    pattern: <ImigongoFill className="text-link opacity-[.13]" />,
    span: "sm:col-span-2 lg:col-span-2",
  },
  {
    title: "Members' wellbeing",
    text: "Caring for one another's daily lives.",
    Icon: HeartPulse,
    tone: "bg-gold text-deep",
    span: "",
  },
  {
    title: "Youth & recovery",
    text: "Walking with young people affected by drugs toward a new life in Christ.",
    Icon: Waypoints,
    tone: "bg-deep text-ivory",
    pattern: <RisingField className="text-gold" />,
    span: "lg:row-span-2",
  },
  {
    title: "Whole-person growth",
    text: "Helping every believer become mature, complete and ready to serve.",
    Icon: Sprout,
    photo: "bible-notes",
    position: "50% 40%",
    span: "sm:col-span-2 lg:col-span-3",
  },
];

function What({ pattern }: SectionProps) {
  const { t } = useStore();
  return (
    <section className="relative isolate pb-16 lg:pb-24">
      <PatternLayer kind={pattern} />
      <div className="wrap">
        <div className="mb-10 grid items-end gap-5 md:grid-cols-2">
          <SectionHeading title={t("What we do, week after week")} />
          <p className="lead text-muted-foreground md:justify-self-end md:text-right lg:max-w-sm">
            Eight callings, one family. Most people start with a single one.
          </p>
        </div>
        <ul className="grid auto-rows-[minmax(13.5rem,auto)] gap-4 [grid-auto-flow:dense] sm:grid-cols-2 lg:auto-rows-[14.5rem] lg:grid-cols-4">
          {tiles.map((tile) => (
            <li key={tile.title} className={tile.span}>
              <Link
                to="/ministries"
                className={cn(
                  cardHover,
                  "rounded-card relative isolate flex h-full flex-col justify-between gap-8 overflow-hidden p-6",
                  tile.photo ? "bg-deep text-white" : tile.tone,
                )}
              >
                {tile.photo && (
                  <>
                    <Photo
                      name={tile.photo}
                      decorative
                      className="absolute inset-0 -z-20"
                      imgClassName={photoZoom}
                      {...(tile.position ? { position: tile.position } : {})}
                    />
                    <span className="from-deep/95 via-deep/45 to-deep/10 absolute inset-0 -z-10 bg-linear-to-t" />
                  </>
                )}
                {tile.pattern && <span className="absolute inset-0 -z-10">{tile.pattern}</span>}
                <span className="relative grid size-12 shrink-0 place-items-center rounded-full border border-current/45">
                  <tile.Icon className="size-5.5" strokeWidth={1.5} aria-hidden />
                  <CrossIcon className="absolute -top-1 -right-0.5 size-3.5" />
                </span>
                <span>
                  <span className="display-3 block">{t(tile.title)}</span>
                  <span className="mt-1.5 block max-w-sm leading-6 opacity-90">{tile.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Doors({ pattern }: SectionProps) {
  const { content, t } = useStore();
  const doors: PhotoName[] = [
    "girl-at-desk",
    "classroom-teal",
    "mother-carrying-child",
    "sewing-workshop",
  ];
  return (
    <section className="bg-tint relative isolate overflow-hidden section-y">
      <PatternLayer kind={pattern} />
      <div className="wrap">
        <SectionHeading align="center" title={t("Four doors that open")}>
          <p>Practical hope for real lives: school, values, second chances and a trade.</p>
        </SectionHeading>
      </div>
      <ul className="no-scrollbar mx-auto mt-12 flex max-w-[1264px] snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:px-8 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {content.programmes
          .filter((p) => p.published)
          .map((p, i) => (
            <li
              key={p.slug}
              className="w-[74vw] max-w-72 shrink-0 snap-center lg:w-auto lg:max-w-none"
            >
              <Link
                to="/programmes/$slug"
                params={{ slug: p.slug }}
                className="group arch bg-deep text-ivory relative block aspect-[3/5] md:aspect-[3/5.4]"
              >
                <span className="absolute inset-x-0 bottom-0 flex h-[44%] flex-col justify-end p-6">
                  <span className="text-ivory/90 leading-6">{p.summary}</span>
                  <span className="text-gold-soft mt-3 inline-flex items-center gap-2 font-medium">
                    {t("Enter")} <ArrowRight className="size-4" aria-hidden />
                  </span>
                </span>
                <span className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.6,0,.2,1)] group-hover:-translate-y-[43%] group-focus-visible:-translate-y-[43%] [@media(hover:none)]:-translate-y-[43%]">
                  <Photo
                    name={doors[i % doors.length] ?? p.photo}
                    decorative
                    className="absolute inset-0"
                    sizes="300px"
                  />
                  <span className="from-deep via-deep/10 absolute inset-0 bg-linear-to-t to-transparent" />
                  <span className="display-3 absolute inset-x-6 bottom-6 [@media(hover:none)]:bottom-8">
                    <span className="text-gold-soft mb-1 block font-sans text-sm">{p.number}</span>
                    {t(p.title)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}

function Voices({ pattern }: SectionProps) {
  const { content, t } = useStore();
  return (
    <section className="section-y relative isolate">
      <PatternLayer kind={pattern} />
      <div className="wrap">
        <SectionHeading eyebrow="Ubuhamya" title={t("Testimony voices")}>
          <p>Short stories of grace, told by the people who lived them.</p>
        </SectionHeading>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {content.testimonies
            .filter((v) => v.published)
            .slice(0, 3)
            .map((v, i) => (
              <Reveal
                key={v.id}
                delay={i * 90}
                className={cn(i === 1 && "lg:translate-y-10", i === 2 && "md:max-lg:col-span-2")}
              >
                <VoiceCard voice={v} seed={i + 1} />
              </Reveal>
            ))}
        </div>
      </div>
    </section>
  );
}

const tracks = [
  { kind: "Song", title: "[CHOIR SONG TO UPLOAD]", seconds: 30 },
  { kind: "Sermon", title: "[SERMON TO UPLOAD]", seconds: 30 },
  { kind: "Praise", title: "[LIVE WORSHIP TO UPLOAD]", seconds: 30 },
];

function Track({ track, n }: { track: (typeof tracks)[number]; n: number }) {
  const { playing, at, progress, toggle } = usePlayer(track.seconds);
  return (
    <li className="flex items-center gap-4 border-t border-white/20 py-4">
      <button
        type="button"
        onClick={toggle}
        aria-label={`${playing ? "Pause" : "Play"} ${track.kind}`}
        className="border-gold/70 text-gold-soft hover:bg-gold hover:text-deep grid size-12 shrink-0 place-items-center rounded-full border transition-colors"
      >
        {playing ? (
          <Pause className="size-5" aria-hidden />
        ) : (
          <Play className="ml-0.5 size-5" aria-hidden />
        )}
      </button>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-white/75">{track.kind}</span>
        <span className="block font-medium">{track.title}</span>
      </span>
      <span className="hidden w-32 sm:block">
        <ArcWaveform progress={progress} playing={playing} seed={n + 4} />
      </span>
      <span className="text-sm text-white/75 tabular-nums">{clock(at)}</span>
    </li>
  );
}

function Worship({ pattern }: SectionProps) {
  const { t } = useStore();
  return (
    <section className="bg-deep text-ivory relative isolate mt-10 overflow-hidden">
      <span className="text-gold absolute inset-0 -z-10">
        <PatternLayer kind={pattern} />
      </span>
      <div className="wrap grid gap-14 pt-16 md:grid-cols-2 lg:gap-20 lg:pt-24">
        <div className="pb-4 md:pb-24">
          <SectionHeading title={t("Lift every voice")}>
            <p className="text-ivory/85">
              Rwandan rhythm, familiar hymns and a choir that always has room for one more.
            </p>
          </SectionHeading>
          <ul className="mt-9 border-b border-white/20">
            {tracks.map((track, i) => (
              <Track key={track.kind} track={track} n={i} />
            ))}
          </ul>
          <Btn to="/contact" variant="gold" arrow className="mt-9">
            {t("Join the choir")}
          </Btn>
        </div>
        <div className="flex items-end gap-3 self-end md:gap-4">
          <Photo
            name="singer-joy"
            position="60% 30%"
            className="aspect-[1/1.9] flex-1 rounded-t-full"
            sizes="260px"
          />
          <Photo
            name="singers-traditional"
            position="22% 40%"
            className="aspect-[1/2.5] flex-1 rounded-t-full"
            sizes="260px"
          />
          <Photo
            name="drum-hands"
            position="40% 50%"
            className="aspect-[1/1.5] flex-1 rounded-t-full"
            sizes="260px"
          />
        </div>
      </div>
    </section>
  );
}

function sayAloud(text: string) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "rw-RW";
  u.rate = 0.75;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function WordOfWeek({ pattern }: SectionProps) {
  const { content, t } = useStore();
  const word = currentWord(content.words);
  const past = pastWords(content.words);
  if (!word) return null;
  return (
    <section className="bg-band section-y relative isolate overflow-hidden text-center">
      <PatternLayer kind={pattern} />
      <Reveal className="wrap">
        <h2 className="text-link font-sans text-base font-semibold">{t("Word of the Week")}</h2>
        <p
          className="script text-link mt-8 text-[clamp(5.5rem,17vw,13rem)] leading-[.75]"
          lang="rw"
        >
          {word.word}
        </p>
        <button
          type="button"
          onClick={() => sayAloud(word.word)}
          className="mt-7 inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 hover:bg-current/10"
        >
          <Volume2 className="size-5" aria-hidden />
          <span>
            {word.say}
            <span className="sr-only">, hear it</span>
          </span>
        </button>
        <p className="display-2 mt-3">“{word.meaning}”</p>
        <p className="lead mx-auto mt-4 max-w-lg">
          {word.verse} <span className="font-semibold">{word.reference}</span>
        </p>
        <details className="mx-auto mt-6 max-w-2xl">
          <summary className="text-link mx-auto w-fit py-2 font-medium underline underline-offset-4">
            {t("Past words")}
          </summary>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {past.map((w) => (
              <li key={w.id} className="bg-card rounded-2xl p-4">
                <p className="display-3" lang="rw">
                  {w.word}
                </p>
                <p>{w.meaning}</p>
                <p className="text-muted-foreground text-sm">{w.reference}</p>
              </li>
            ))}
          </ul>
        </details>
      </Reveal>
    </section>
  );
}

function AddLight({ pattern }: SectionProps) {
  const { t } = useStore();
  return (
    <section className="bg-deep text-ivory relative isolate grid min-h-[36rem] place-items-center overflow-hidden text-center 3xl:min-h-[46rem]">
      <span className="absolute inset-0 -z-10">
        <PatternLayer kind={pattern} />
        <span className="absolute inset-0 bg-radial from-[#0e2f34]/95 from-25% to-transparent to-65%" />
      </span>
      <Reveal className="wrap py-20">
        <LightsCounter className="font-display text-[clamp(1.9rem,1.2rem+2.6vw,3.25rem)] leading-tight font-medium" />
        <p className="lead text-ivory/85 mx-auto mt-5 max-w-md">
          Every prayer, gift, RSVP and new member adds a cross to this sky.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Btn to="/prayer-wall" variant="gold">
            {t("Add your light")}
          </Btn>
          <Btn to="/give" variant="light">
            {t("Give")}
          </Btn>
        </div>
      </Reveal>
    </section>
  );
}

function Events({ pattern }: SectionProps) {
  const { content, ready, t } = useStore();
  return (
    <section className="section-y relative isolate">
      <PatternLayer kind={pattern} />
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <SectionHeading title={t("Come and meet us")} />
          <Btn to="/events" variant="outline" arrow>
            {t("All events")}
          </Btn>
        </div>
        <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pt-2 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {[0, 1, 2].map((i) => {
            const e = content.events[i];
            return (
              <div key={i} className="w-[80vw] shrink-0 snap-center md:w-auto">
                {ready && e ? <EventCard event={e} /> : <EventSkeleton />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function GiveBand({ pattern }: SectionProps) {
  const { t } = useStore();
  return (
    <section className="bg-teal relative isolate overflow-hidden pt-20 pb-32 text-white lg:pt-28 lg:pb-44">
      <span className="absolute inset-0 -z-10">
        <PatternLayer kind={pattern} />
      </span>
      <div className="wrap flex md:justify-end">
        <Reveal className="max-w-xl">
          <h2 className="display-1">{t("Your gift goes out to the four corners")}</h2>
          <p className="lead mt-5">
            A uniform, a toolbox, a visit, a song. Small gifts travel further than you think.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn to="/give" search={{ frequency: "once" }} variant="gold">
              {t("Give once")}
            </Btn>
            <Btn to="/give" search={{ frequency: "monthly" }} variant="light">
              {t("Give monthly")}
            </Btn>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export const homeSections: Record<HomeSectionId, (props: SectionProps) => ReactNode> = {
  scripture: Scripture,
  who: Who,
  what: What,
  programmes: Doors,
  voices: Voices,
  worship: Worship,
  word: WordOfWeek,
  lights: AddLight,
  events: Events,
  give: GiveBand,
};

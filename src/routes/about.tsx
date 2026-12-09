import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { ImigongoBand } from "@/components/patterns/imigongo-band";
import { CrossIcon, Mark } from "@/components/patterns/mark";
import {
  ArchImage,
  btnClass,
  Btn,
  Duotone,
  Eyebrow,
  Fact,
  Photo,
  Reveal,
  SectionHeading,
  StatValue,
} from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import { objectives, visionMission } from "@/content/site";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About us",
      "The story, faith, vision and leadership of Abanaziri Ministry, a Christian family from the Rwandan community in Queensland.",
    ),
  component: About,
});

const milestones: { title: string; text: string; photo: PhotoName }[] = [
  {
    title: "Roots",
    text: "Believers from the Rwandan community began meeting in Queensland to pray and worship together.",
    photo: "tea-picker-rwanda",
  },
  {
    title: "Becoming a ministry",
    text: "The founding members wrote our constitution and formed Abanaziri, with its head office in Yarrabilba.",
    photo: "bible-reader",
  },
  {
    title: "Growing in worship",
    text: "The choir and dance ministry took shape, and more families came.",
    photo: "tambourine",
  },
  {
    title: "Reaching out",
    text: "Evangelism, friendship with young people, and care for neighbours in need.",
    photo: "serving-meals",
  },
  {
    title: "Programmes",
    text: "Education and vocational programmes, including Teen Mothers Back to School.",
    photo: "students-reading",
  },
  {
    title: "Today",
    text: "[WHERE THE MINISTRY IS TODAY, TO CONFIRM]",
    photo: "brisbane-river",
  },
];

const values = [
  { title: "Devotion", text: "We belong to God first." },
  { title: "Integrity", text: "Good character and a good testimony." },
  { title: "Unity", text: "One family, many stories." },
  { title: "Service", text: "Faith that acts." },
  { title: "Respect", text: "Honouring leadership and one another." },
];

const governance = [
  {
    title: "General Assembly",
    when: "Meets every year",
    text: "All members. It elects leaders and approves the plans and accounts.",
  },
  {
    title: "Executive Committee",
    when: "Meets at least every quarter",
    text: "Carries out what the Assembly decides and guides daily work.",
  },
  {
    title: "Departments & ministries",
    when: "Serve every week",
    text: "Where members use their gifts, from the choir to home visits.",
  },
];

function About() {
  const { content, t } = useStore();
  const members = content.home.stats.find((s) => s.id === "members");
  const programmes = content.home.stats.find((s) => s.id === "programmes");

  return (
    <>
      <section className="text-ivory relative isolate flex min-h-[min(58rem,100svh)] flex-col overflow-hidden">
        <Photo
          name="congregation-singing"
          decorative
          eager
          className="absolute inset-0 -z-20"
          sizes="100vw"
        />
        <div className="from-deep/90 via-deep/45 to-deep/60 absolute inset-0 -z-10 bg-linear-to-t" />
        <div className="wrap flex flex-1 flex-col items-center justify-center pt-28 pb-12 text-center">
          <h1 className="animate-rise font-display max-w-4xl text-[clamp(3rem,1.6rem+6vw,6.25rem)] leading-[1] font-medium tracking-tight text-balance">
            {t("A people set apart")}
          </h1>
          <p className="lead animate-rise mt-6" style={{ "--d": "100ms" }}>
            Our story, our faith and the way we serve.
          </p>
          <a
            href="#story"
            className={btnClass("ivory", "animate-rise mt-8")}
            style={{ "--d": "200ms" }}
          >
            {t("Our story")} <ChevronRight className="size-4.5" aria-hidden />
          </a>
        </div>
        <dl className="glass grid grid-cols-2 border-x-0 border-b-0 py-3 md:grid-cols-4 md:py-7">
          {[
            { dt: t("Founded"), dd: "[YEAR]" },
            { dt: t("Members & friends"), dd: members ? <StatValue stat={members} /> : "[000]" },
            { dt: t("Serving"), dd: "All of Australia" },
            { dt: t("Programmes"), dd: programmes ? <StatValue stat={programmes} /> : "[00]" },
          ].map((s, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col-reverse px-4 py-2.5 text-center",
                i > 0 && "md:border-l md:border-white/25",
                i % 2 === 1 && "max-md:border-l max-md:border-white/25",
              )}
            >
              <dt className="text-sm text-white/85">{s.dt}</dt>
              <dd className="font-display text-xl font-medium md:text-3xl">{s.dd}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="story" className="section-y scroll-mt-16 overflow-hidden">
        <div className="wrap">
          <SectionHeading title={t("Our story")}>
            <p>From a few families praying in Kinyarwanda to a ministry that serves a nation.</p>
          </SectionHeading>
        </div>
        <div
          className="no-scrollbar relative mt-12 overflow-x-auto focus-visible:outline-offset-[-4px]"
          tabIndex={0}
          role="region"
          aria-label="Timeline, scroll sideways"
        >
          <div className="w-max min-w-full">
            <ol className="flex gap-6 px-[max(1.25rem,calc((100vw-1200px)/2))]">
              {milestones.map((m, i) => (
                <li key={m.title} className="flex w-[17.5rem] shrink-0 flex-col lg:w-[19rem]">
                  <Reveal delay={(i % 4) * 80} className="flex h-full flex-col">
                    <Photo
                      name={m.photo}
                      decorative
                      className={cn("rounded-card", i % 2 ? "aspect-[1.15]" : "aspect-[1.5]")}
                      sizes="320px"
                    />
                    <p className="mt-5 text-sm">
                      <Fact>[DATE TO CONFIRM]</Fact>
                    </p>
                    <h3 className="display-3 mt-1">{t(m.title)}</h3>
                    <p className="text-muted-foreground mt-2">
                      <Fact>{m.text}</Fact>
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
            <ImigongoBand className="mt-8" moving={false} units={46} />
          </div>
        </div>
      </section>

      <section className="bg-tint section-y overflow-hidden">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="relative">
            <p
              className="script text-link relative z-10 text-[clamp(6rem,20vw,14rem)] leading-[.7]"
              lang="rw"
            >
              Abanaziri
            </p>
            <Photo
              name="man-praying-bible"
              className="rounded-panel mt-2 ml-auto aspect-[1.5] w-[86%] md:mt-0"
            />
          </div>
          <div>
            <SectionHeading title={t("The meaning of our name")} />
            <div className="mt-6 grid gap-5">
              <p className="lead">
                In the Bible, a Nazirite made a special vow to be set apart for God (Numbers 6).
                Samson, Samuel and John the Baptist are remembered for lives wholly given to Him.
              </p>
              <p className="text-muted-foreground">
                We took this name because we believe every follower of Jesus is called to the same
                devotion: turning away from sin, living with integrity and making Christ the centre
                of everything.
              </p>
              <p className="font-medium">
                Being set apart is not distance from people. It is being close enough to God to
                carry His love to everyone we meet.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="text-ivory relative isolate overflow-hidden py-20 lg:py-32">
        <Duotone name="rwanda-hills-path" decorative sizes="100vw" className="-z-20" />
        <div className="bg-deep/45 absolute inset-0 -z-10" />
        <div className="wrap grid gap-5 md:grid-cols-2">
          {(
            [
              ["Vision", "Icyerekezo", visionMission.vision],
              ["Mission", "Inshingano", visionMission.mission],
            ] as const
          ).map(([en, rw, text], i) => (
            <Reveal
              key={en}
              delay={i * 120}
              className={cn(
                "glass rounded-panel flex min-h-[26rem] flex-col p-8 lg:min-h-[32rem] lg:p-12",
                i === 1 && "md:translate-y-10",
              )}
            >
              <CrossIcon className="text-gold-soft size-8" />
              <h2 className="mt-5 text-lg font-medium">
                {en} · <span lang="rw">{rw}</span>
              </h2>
              <p className="display-2 mt-auto pt-8">{text.en}</p>
              <p className="mt-5 text-white/85" lang="rw">
                {text.rw}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-y">
        <div className="wrap">
          <SectionHeading title={t("What our constitution asks of us")}>
            <p>Eight objectives guide everything we plan, fund and celebrate.</p>
          </SectionHeading>
          <ol className="mt-12 grid gap-x-16 md:grid-cols-2">
            {objectives.map((o, i) => (
              <li key={i} className="border-border border-t">
                <Reveal delay={(i % 2) * 80} className="flex gap-5 py-6">
                  <span className="font-display text-goldtext relative w-10 shrink-0 text-2xl">
                    <CrossIcon className="text-gold mb-1 block size-5" />
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-lg leading-7">{o.en}</span>
                    <span className="text-muted-foreground mt-1.5 block text-[.9375rem]" lang="rw">
                      {o.rw}
                    </span>
                  </span>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y">
        <div className="wrap">
          <SectionHeading align="center" title={t("Our values")} />
          <ul className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {values.map((v, i) => (
              <li
                key={v.title}
                className={cn(i % 2 === 1 && "lg:translate-y-10", i === 4 && "max-lg:col-span-2")}
              >
                <div
                  className={cn(
                    "rounded-card flex h-full min-h-44 flex-col justify-between gap-6 p-5 md:p-6 lg:min-h-60",
                    [
                      "bg-deep text-ivory",
                      "bg-band",
                      "bg-teal text-white",
                      "bg-gold text-deep",
                      "bg-card border-border border",
                    ][i],
                  )}
                >
                  <CrossIcon className="size-5" />
                  <div>
                    <h3 className="display-3">{t(v.title)}</h3>
                    <p className="mt-2 leading-6">{v.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="text-foreground relative isolate pt-10 pb-16 lg:pt-20 lg:pb-24">
        <div className="wrap">
          <SectionHeading title={t("Leadership")}>
            <p>
              Elected by the General Assembly for two years, renewable once. Portraits and names
              will appear here once confirmed.
            </p>
          </SectionHeading>
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:gap-x-8">
            {content.leaders.map((l, i) => (
              <li key={l.id}>
                <Reveal delay={(i % 3) * 90}>
                  {l.photo ? (
                    <Photo
                      name={l.photo}
                      className="arch aspect-[4/5]"
                      position="50% 20%"
                      sizes="(min-width: 768px) 33vw, 50vw"
                    />
                  ) : (
                    <div
                      className={cn(
                        "arch grid aspect-[4/5] place-items-center",
                        i % 2 ? "bg-teal text-ivory" : "bg-deep text-gold",
                      )}
                    >
                      <Mark className="h-2/5 opacity-80" />
                    </div>
                  )}
                  <h3 className="mt-5 text-xl leading-6 font-semibold">
                    <Fact>{l.name}</Fact>
                  </h3>
                  <p className="text-link mt-1.5 font-medium">
                    {l.role} · <span lang="rw">{l.roleRw}</span>
                  </p>
                  <p className="text-muted-foreground mt-1 text-[.9375rem]">{l.bio}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-band section-y">
        <div className="wrap">
          <SectionHeading title={t("How we are governed")}>
            <p>Decisions are taken openly and by majority, and every member has a voice.</p>
          </SectionHeading>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            <span
              className="bg-gold absolute top-7 left-7 h-[calc(100%-8rem)] w-0.5 md:h-0.5 md:w-[70%]"
              aria-hidden
            />
            {governance.map((g, i) => (
              <li key={g.title} className="relative pl-20 md:pl-0">
                <span className="bg-deep text-gold font-display absolute left-0 grid size-14 place-items-center rounded-full text-2xl md:static">
                  {i + 1}
                </span>
                <h3 className="display-3 md:mt-5">{t(g.title)}</h3>
                <p className="text-link mt-1 font-medium">{g.when}</p>
                <p className="mt-2 max-w-xs">{g.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pt-16 pb-32 lg:pt-24 lg:pb-44">
        <div className="wrap grid items-center gap-10 md:grid-cols-[1fr_.7fr] lg:gap-20">
          <div>
            <Eyebrow className="mb-4">Murakaza neza · Welcome</Eyebrow>
            <h2 className="display-1">{t("Become part of the family")}</h2>
            <p className="lead text-muted-foreground mt-5 max-w-lg">
              Ask to join, and the committee will answer within 30 days. Until then, simply come and
              sit with us.
            </p>
            <Btn to="/contact" search={{ topic: "Become a member" }} arrow className="mt-8">
              {t("Become a member")}
            </Btn>
          </div>
          <ArchImage name="women-embrace" className="max-h-[28rem] w-full max-md:order-first" />
        </div>
      </section>
    </>
  );
}

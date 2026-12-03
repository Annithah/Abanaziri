import {
  Baby,
  Backpack,
  BookMarked,
  Brain,
  Compass,
  HandCoins,
  HeartPulse,
  MessagesSquare,
  PiggyBank,
  School,
  Shirt,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { CrossIcon, Mark } from "@/components/patterns/mark";
import { RisingField } from "@/components/patterns/rising-field";
import {
  ArchImage,
  Btn,
  Card,
  CrossList,
  Fact,
  Photo,
  Reveal,
  StatRow,
} from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import { closingQuote } from "@/content/programmes";
import type { Programme } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface DiveProps {
  p: Programme;
  /** The detail page shows every part; the overview page shows the heart of it. */
  full?: boolean;
}

function Title({ p, full }: DiveProps) {
  const { t } = useStore();
  return (
    <header>
      {p.draft && (
        <p className="mb-3 text-sm">
          <Fact>[DRAFT: TO CONFIRM WITH THE MINISTRY]</Fact>
        </p>
      )}
      <h2 className="display-1">{full ? t("What it is") : t(p.title)}</h2>
    </header>
  );
}

function More({ p, full, light }: DiveProps & { light?: boolean }) {
  return full ? null : (
    <Btn
      to="/programmes/$slug"
      params={{ slug: p.slug }}
      variant={light ? "light" : "outline"}
      arrow
    >
      Read more
    </Btn>
  );
}

function Education({ p, full = false }: DiveProps) {
  return (
    <section className="section-y">
      <div className="wrap grid gap-12 md:grid-cols-2 lg:gap-20">
        <div>
          <div className="grid grid-cols-[1.3fr_1fr] gap-4 md:sticky md:top-28">
            <Photo name="boy-writing" className="rounded-card col-span-2 aspect-[1.35]" />
            <Photo name="students-reading" className="rounded-card aspect-[1.1]" sizes="320px" />
            <Photo name="hands-up-class" className="rounded-full" sizes="260px" />
          </div>
        </div>
        <div>
          <Title p={p} full={full} />
          <div className="mt-6 grid gap-5">
            {p.intro.map((text, i) => (
              <p key={i} className={i === 0 ? "lead" : "text-muted-foreground"}>
                {text}
              </p>
            ))}
          </div>
          <h3 className="display-3 mt-10 mb-4">What we do</h3>
          <CrossList items={p.activities} className="lg:grid-cols-2" />
          <StatRow stats={p.stats} className="border-border mt-10 border-t pt-8" />
          <Card className="mt-10 p-6">
            <h3 className="display-3">
              Meet <Fact>[NAME]</Fact>
            </h3>
            <p className="text-muted-foreground mt-2">
              <Fact>[A SHORT STUDENT STORY, SHARED WITH CONSENT]</Fact>
            </p>
          </Card>
          {full && (
            <p className="mt-6">
              Who it serves: <Fact>[AGE RANGE, LOCATION AND NUMBERS TO CONFIRM]</Fact>
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn to="/give" search={{ fund: "Education Project" }} variant="gold">
              Sponsor a student
            </Btn>
            <More p={p} full={full} />
          </div>
        </div>
      </div>
    </section>
  );
}

const pillars: { title: string; photo: PhotoName; items: string[] }[] = [
  {
    title: "Teach",
    photo: "teacher-classroom",
    items: ["Bible lessons and Sunday school", "Christian values", "Kinyarwanda and our heritage"],
  },
  {
    title: "Train",
    photo: "students-laptops",
    items: ["Leadership and communication", "Digital basics", "Caring for others"],
  },
  {
    title: "Transform",
    photo: "children-faces",
    items: ["Mentoring relationships", "Service projects", "Discovering a calling"],
  },
];

function TeachThem({ p, full = false }: DiveProps) {
  return (
    <section className="bg-tint relative isolate overflow-hidden section-y">
      <div className="text-link absolute inset-0 -z-10">
        <CrossGrid className="opacity-60" />
      </div>
      <div className="wrap">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="relative mb-7 grid h-36 w-30 place-items-center" aria-hidden>
            <svg viewBox="0 0 120 144" className="text-deep absolute inset-0 dark:text-[#17393E]">
              <path
                d="M60 3C78 15 98 20 115 20V74C115 106 92 128 60 141 28 128 5 106 5 74V20C22 20 42 15 60 3Z"
                fill="currentColor"
                stroke="#C9A13B"
                strokeWidth="4"
              />
            </svg>
            <Mark className="text-gold relative h-20" />
          </div>
          <Title p={p} full={full} />
          <p className="lead mt-6">{p.intro[0]}</p>
          {full && <p className="text-muted-foreground mt-4">{p.intro[1]}</p>}
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {pillars.map((x, i) => (
            <li key={x.title}>
              <Reveal delay={i * 100}>
                <Photo name={x.photo} className="arch aspect-[1/1.1]" />
                <h3 className="display-2 mt-6">{x.title}</h3>
                <CrossList items={x.items} className="mt-4" />
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-14 grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <blockquote>
            <p className="display-3">
              “Train up a child in the way he should go; even when he is old he will not depart from
              it.”
            </p>
            <footer className="text-link mt-3 font-semibold">Proverbs 22:6</footer>
          </blockquote>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Btn to="/contact" search={{ topic: "Enrol a child" }}>
              Enrol a child
            </Btn>
            <More p={p} full={full} />
          </div>
        </div>
        {full && (
          <div className="border-border mt-14 grid gap-8 border-t pt-10 md:grid-cols-2">
            <div>
              <h3 className="display-3">For parents</h3>
              <p className="mt-3">
                Families are part of every class. <Fact>[PARENT SCHEDULE TO CONFIRM]</Fact>
              </p>
            </div>
            <StatRow stats={p.stats} />
          </div>
        )}
      </div>
    </section>
  );
}

const provided: [LucideIcon, string][] = [
  [HandCoins, "School fees"],
  [Shirt, "Uniforms"],
  [Backpack, "Learning materials"],
  [MessagesSquare, "Counselling"],
  [Users, "Mentorship"],
  [Baby, "Childcare access"],
  [BookMarked, "Parenting guidance"],
  [Brain, "Life skills"],
  [HeartPulse, "Reproductive health education"],
  [PiggyBank, "Financial literacy"],
  [Compass, "Vocational guidance"],
  [School, "Community awareness"],
];

const steps = [
  ["Identify", "We find young mothers who have left school."],
  ["Assess", "We listen, and learn what each one needs."],
  ["Plan", "Families and schools agree the way back with her."],
  ["Support", "Materials, transport, counselling and a mentor."],
  ["Follow up", "We keep visiting, and celebrate progress."],
] as const;

const outcomes = [
  "More teen mothers back in formal education",
  "Better attendance and retention",
  "Less stigma, at school and at home",
  "Greater confidence and life skills",
  "Stronger family and community support",
  "Better prospects for mothers and their children",
];

function StoryBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Reveal className="border-border grid gap-5 border-t py-10 lg:grid-cols-[16rem_1fr] lg:gap-14">
      <h3 className="display-2">{title}</h3>
      <div>{children}</div>
    </Reveal>
  );
}

function TeenMothers({ p, full = false }: DiveProps) {
  return (
    <section className="section-y overflow-hidden">
      <div className="wrap">
        <div className="grid items-end gap-8 md:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div>
            <Title p={p} full={full} />
            <p className="lead mt-6 max-w-xl">{p.intro[1]}</p>
          </div>
          <Photo name="hands-writing" className="rounded-card aspect-[1.5]" />
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-[1fr_1.4fr] lg:gap-16">
          <ArchImage name="mother-carrying-child" className="max-md:aspect-square" />
          <div className="self-center">
            <h3 className="display-2">The challenge</h3>
            <p className="mt-4">{p.intro[0]}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {["Stigma", "Money", "Childcare", "Family pressure", "Little support"].map((c) => (
                <li key={c} className="bg-band rounded-full px-4 py-1.5 font-medium">
                  {c}
                </li>
              ))}
            </ul>
            <Photo name="teacher-writing" className="rounded-card mt-8 aspect-[2]" />
          </div>
        </div>

        <h3 className="display-2 mt-16">What we provide</h3>
        <ul className="border-border mt-7 grid grid-cols-2 border-t border-l md:grid-cols-3 lg:grid-cols-4">
          {provided.map(([Icon, label]) => (
            <li
              key={label}
              className="border-border flex min-h-32 flex-col justify-between gap-4 border-r border-b p-5"
            >
              <Icon className="text-link size-7" strokeWidth={1.4} aria-hidden />
              <span className="leading-5 font-medium">{label}</span>
            </li>
          ))}
        </ul>

        <h3 className="display-2 mt-16">How it works</h3>
        <ol className="relative mt-10 grid gap-8 md:grid-cols-5 md:gap-5">
          <svg
            viewBox="0 0 1000 90"
            preserveAspectRatio="none"
            className="text-gold absolute -top-5 left-0 hidden h-20 w-full md:block"
            aria-hidden
          >
            <path
              d="M20 34C250 100 420 -20 600 34S860 70 985 8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {steps.map(([title, text], i) => (
            <li key={title} className="relative max-md:flex max-md:gap-5">
              <span className="bg-deep text-gold font-display grid size-12 shrink-0 place-items-center rounded-full text-xl">
                {i + 1}
              </span>
              <div className="md:mt-6">
                <h4 className="display-3">{title}</h4>
                <p className="text-muted-foreground mt-1.5">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        {full && (
          <div className="mt-16">
            <StoryBlock title="Expected results">
              <StatRow stats={p.stats} />
              <CrossList items={outcomes} className="mt-8 md:grid-cols-2" />
            </StoryBlock>
            <StoryBlock title="Partners">
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {["Schools", "Local authorities", "Churches", "NGOs"].map((x) => (
                  <li
                    key={x}
                    className="border-border grid min-h-24 place-content-center rounded-2xl border border-dashed p-3 text-center"
                  >
                    <span className="font-medium">{x}</span>
                    <span className="text-muted-foreground text-sm">[LOGOS]</span>
                  </li>
                ))}
              </ul>
            </StoryBlock>
            <StoryBlock title="Built to last">
              <p className="lead">
                Families, schools and communities are involved from the start, and progress is
                monitored and evaluated regularly.
              </p>
            </StoryBlock>
          </div>
        )}

        <div className="bg-deep text-ivory rounded-panel mt-16 grid overflow-hidden md:grid-cols-[1.5fr_1fr]">
          <div className="p-7 md:p-12">
            <blockquote className="display-2">“{closingQuote}”</blockquote>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn to="/give" search={{ fund: "Teen Mothers Back to School" }} variant="gold">
                Support a young mother
              </Btn>
              <More p={p} full={full} light />
            </div>
          </div>
          <Photo name="mother-baby-reading" className="min-h-64" />
        </div>
      </div>
    </section>
  );
}

const trades: [string, PhotoName][] = [
  ["Tailoring", "sewing-workshop"],
  ["Carpentry", "carving-chisel"],
  ["Hairdressing", "hair-braiding"],
  ["Digital skills", "computer-lab"],
  ["Electrical basics", "electrical-tools"],
  ["Hospitality", "pastry-training"],
];
const journey = ["Enrol", "Learn", "Practise", "Mentoring", "Certificate", "Work"];

function Career({ p, full = false }: DiveProps) {
  return (
    <section className="bg-deep text-ivory section-y relative isolate overflow-hidden">
      <div className="text-gold absolute inset-0 -z-10">
        <RisingField />
      </div>
      <div className="wrap grid gap-8 md:grid-cols-2 lg:gap-16">
        <Title p={p} full={full} />
        <div className="grid content-end gap-4">
          <p className="lead">{p.intro[0]}</p>
          <p className="text-ivory/85">{p.intro[1]}</p>
        </div>
      </div>
      <div
        className="no-scrollbar mt-12 overflow-x-auto outline-offset-[-4px]"
        tabIndex={0}
        role="region"
        aria-label="Trades, scroll sideways"
      >
        <ul className="flex w-max gap-4 px-[max(1.25rem,calc((100vw-1200px)/2))]">
          {trades.map(([title, photo], i) => (
            <li
              key={title}
              className={cn(
                "rounded-card relative w-64 overflow-hidden lg:w-72",
                i % 2 ? "mt-8 h-80" : "mb-8 h-80",
              )}
            >
              <Photo name={photo} decorative className="absolute inset-0" sizes="300px" />
              <div className="from-deep/95 absolute inset-0 bg-linear-to-t to-transparent to-60%" />
              <div className="absolute inset-x-5 bottom-5">
                <h3 className="display-3">{title}</h3>
                <p className="mt-1 text-sm">
                  <Fact>[TO CONFIRM]</Fact>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap mt-14">
        <ol className="grid grid-cols-2 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {journey.map((j, i) => (
            <li key={j} className="border-gold/60 border-t pt-4 pr-3">
              <CrossIcon className={cn("text-gold mb-2 block", i === 5 ? "size-6" : "size-4")} />
              <span className="text-lg font-medium">{j}</span>
            </li>
          ))}
        </ol>
        {full && (
          <dl className="mt-12 flex flex-wrap gap-10">
            {p.stats.map((s) => (
              <div key={s.id} className="flex flex-col-reverse">
                <dt className="text-ivory/85">{s.label}</dt>
                <dd className="font-display text-gold text-5xl">{s.value ?? s.placeholder}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-12 flex flex-wrap gap-3">
          <Btn to="/contact" search={{ topic: "Apply to train" }} variant="gold">
            Apply to train
          </Btn>
          <More p={p} full={full} light />
        </div>
      </div>
    </section>
  );
}

function Plain({ p, full = false }: DiveProps) {
  return (
    <section className="section-y wrap grid gap-10 md:grid-cols-2">
      <Photo name={p.photo} className="rounded-card aspect-[1.2]" />
      <div>
        <Title p={p} full={full} />
        {p.intro.map((x, i) => (
          <p key={i} className="mt-5">
            {x}
          </p>
        ))}
        <CrossList items={p.activities} className="my-8" />
        <More p={p} full={full} />
      </div>
    </section>
  );
}

const dives: Record<string, (props: DiveProps) => ReactNode> = {
  "education-project": Education,
  "teach-them-initiative": TeachThem,
  "teen-mothers-back-to-school": TeenMothers,
  "youth-career-vocational-training-school": Career,
};

export function DeepDive(props: DiveProps) {
  const Layout = dives[props.p.slug] ?? Plain;
  return <Layout {...props} />;
}

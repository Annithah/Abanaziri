import { Link } from "@tanstack/react-router";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Constellation } from "@/components/patterns/constellation";
import { CountUp, Photo } from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AustraliaMap } from "./australia-map";
import { Panel } from "./kit";

const tipStyle = {
  background: "#0E2F34",
  border: 0,
  borderRadius: 10,
  color: "#F6F4EE",
  padding: "4px 10px",
};

/** Five periods, the latest highlighted in gold. History is demo data until a backend exists. */
function MiniBars({ values, unit = "" }: { values: number[]; unit?: string }) {
  const data = values.map((value, i) => ({
    name: i === values.length - 1 ? "Now" : `${values.length - 1 - i} back`,
    value,
  }));
  return (
    <div className="h-18 max-w-28 min-w-0 flex-1 md:max-lg:max-w-none md:max-lg:flex-none">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 4, bottom: 0, left: 0, right: 0 }}>
          <XAxis dataKey="name" hide />
          <Tooltip
            cursor={false}
            contentStyle={tipStyle}
            itemStyle={{ color: "#F6F4EE" }}
            formatter={(v: number) => [`${unit}${v}`, ""]}
            separator=""
            wrapperStyle={{ zIndex: 10 }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={13} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell
                key={d.name}
                className={i === data.length - 1 ? "fill-gold" : "fill-teal dark:fill-[#5FB3BD]"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Ring({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <span className="relative grid size-18 shrink-0 place-items-center">
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".2"
          strokeWidth="4"
        />
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${Math.min(1, value)} 1`}
        />
      </svg>
      <span className="font-semibold">{label}</span>
    </span>
  );
}

const goals = [
  { name: "Teen Mothers", value: 92 },
  { name: "Education", value: 88 },
  { name: "Youth Career", value: 80 },
  { name: "Teach Them", value: 84 },
];

/** Faces for the demo members: stock photos, not real people of the ministry. */
const faces: PhotoName[] = ["woman-garden-smiling", "friends-smiling", "notebook-student"];

function Trend({ bars }: { bars: number[] }) {
  const [before = 0, now = 0] = bars.slice(-2);
  const change = before ? Math.round(((now - before) / before) * 100) : 0;
  const Icon = change < 0 ? TrendingDown : TrendingUp;
  return (
    <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
      <span className="text-link inline-flex items-center gap-1 font-semibold">
        <Icon className="size-4" aria-hidden />
        {change > 0 && "+"}
        {change}%
      </span>
      vs last month
    </p>
  );
}

/** "in 4 days" once the event has a date; the site never invents one. */
function whenIs(date: string | null | undefined) {
  if (!date) return "Next event: date to confirm";
  const days = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "Latest event";
  return days === 0
    ? "Next event is today"
    : `Next event in ${days} ${days === 1 ? "day" : "days"}`;
}

export function Overview() {
  const { content } = useStore();
  const { members, giving, prayers, applications, events, lights } = content;
  const total = giving.donations.reduce((sum, d) => sum + d.amount, 0);
  const paid = members.filter((m) => m.paid).length;
  const paidPercent = members.length ? Math.round((paid / members.length) * 100) : 0;
  const goal = Math.round(goals.reduce((s, g) => s + g.value, 0) / goals.length);
  const best = Math.max(...goals.map((g) => g.value));
  const waiting = applications.filter((a) => a.stage === "New" || a.stage === "Committee review");
  const oldest = Math.max(0, ...waiting.map((a) => a.daysWaiting));
  const upcoming = events
    .filter((e) => e.date && new Date(e.date).getTime() >= Date.now())
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""))[0];
  const next = upcoming ?? events.find((e) => e.featured) ?? events[0];
  const guests = next?.rsvps.reduce((s, r) => s + r.guests, 0) ?? 0;
  const regions = new Map<string, number>();
  members.forEach((m) => regions.set(m.region, (regions.get(m.region) ?? 0) + 1));

  const kpis = [
    { label: "Members", value: members.length, bars: [18, 20, 21, 23, members.length], unit: "" },
    { label: "Giving this month", value: total, bars: [120, 150, 135, 180, total], unit: "$" },
    {
      label: "Prayer requests this week",
      value: prayers.length,
      bars: [6, 9, 7, 11, prayers.length],
      unit: "",
    },
  ];
  const gauge = [
    { name: "Up to date", value: paid },
    { name: "Not yet", value: members.length - paid },
  ];

  return (
    <>
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {kpis.map((k) => (
          <Panel
            key={k.label}
            className="flex min-w-72 items-end justify-between gap-3 md:min-w-0 md:max-lg:flex-col md:max-lg:items-stretch"
          >
            <div>
              <h2 className="text-muted-foreground font-sans text-[.9375rem] font-normal">
                {k.label}
              </h2>
              <p className="font-display mt-1 text-4xl font-medium">
                {k.unit}
                <CountUp to={k.value} />
              </p>
              <Trend bars={k.bars} />
            </div>
            <MiniBars values={k.bars} unit={k.unit} />
          </Panel>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1.9fr]">
        <Panel className="flex flex-col items-center text-center">
          <h2 className="font-sans text-base font-semibold">Monthly contributions paid</h2>
          <p className="font-display mt-2 text-5xl font-medium">{paidPercent}%</p>
          <div className="mt-2 h-27 w-full max-w-52">
            <ResponsiveContainer>
              <PieChart>
                <Tooltip contentStyle={tipStyle} itemStyle={{ color: "#F6F4EE" }} />
                <Pie
                  data={gauge}
                  dataKey="value"
                  startAngle={180}
                  endAngle={0}
                  cx="50%"
                  cy="100%"
                  innerRadius="115%"
                  outerRadius="190%"
                  cornerRadius={4}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  <Cell className="fill-teal dark:fill-[#5FB3BD]" />
                  <Cell className="fill-muted-foreground/25" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-muted-foreground mt-3 text-[.9375rem]">
            {paid} of {members.length} members are up to date on the $20 a month
          </p>
        </Panel>

        <Panel className="flex flex-col">
          <h2 className="text-center font-sans text-base font-semibold">
            Programme goals (sample)
          </h2>
          <p className="font-display mt-2 text-center text-5xl font-medium">{goal}%</p>
          <ul className="my-4 grid gap-1.5 text-[.9375rem]">
            {goals.map((g) => (
              <li key={g.name} className="flex items-center gap-2">
                <span
                  className={cn(
                    "size-2 rounded-full",
                    g.value === best ? "bg-gold" : "bg-teal dark:bg-[#5FB3BD]",
                  )}
                  aria-hidden
                />
                {g.name}
                <span className="text-muted-foreground ml-auto">{g.value}%</span>
              </li>
            ))}
          </ul>
          <Link
            to="/admin/$screen"
            params={{ screen: "programmes" }}
            className="border-foreground/60 hover:bg-muted mt-auto grid min-h-11 place-items-center rounded-full border font-medium"
          >
            View details
          </Link>
        </Panel>

        <Panel className="grid gap-4 md:max-xl:col-span-2 sm:grid-cols-[13rem_1fr]">
          <div>
            <h2 className="font-sans text-base font-semibold">Where members live</h2>
            <ul className="mt-4 grid gap-1.5 text-[.9375rem]">
              {[...regions]
                .sort((a, b) => b[1] - a[1])
                .map(([name, n]) => (
                  <li key={name} className="flex justify-between gap-3">
                    {name} <span className="text-muted-foreground">{n}</span>
                  </li>
                ))}
            </ul>
          </div>
          <div className="ml-auto w-full max-w-[26rem]">
            <AustraliaMap counts={regions} />
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="grid gap-4">
          <Link
            to="/admin/$screen"
            params={{ screen: "applications" }}
            className="bg-deep text-ivory flex items-center gap-5 rounded-[3rem] p-4 pr-8"
          >
            <Ring value={oldest / 30} label={String(waiting.length)} color="#C9A13B" />
            <span>
              <span className="block text-lg font-semibold">Applications awaiting answer</span>
              <span className="text-ivory/85">Oldest: {oldest}/30 days</span>
            </span>
          </Link>
          <Link
            to="/admin/$screen"
            params={{ screen: "events" }}
            className="flex items-center gap-5 bg-teal-700 rounded-[3rem] p-4 pr-8 text-white"
          >
            <Ring value={guests / 100} label={String(guests)} color="#7CC6CF" />
            <span>
              <span className="block text-lg font-semibold">{whenIs(next?.date)}</span>
              <span>
                {next?.title}: {guests} RSVPs
              </span>
            </span>
          </Link>
        </div>
        <Link
          to="/admin/$screen"
          params={{ screen: "constellation" }}
          className={cn(
            "group from-teal to-deep text-ivory relative isolate flex min-h-52 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-linear-160 p-6",
          )}
        >
          <span className="absolute inset-0 -z-10">
            <Constellation edge="right" density={1.3} />
          </span>
          <span className="bg-ivory text-deep absolute top-5 right-5 grid size-12 place-items-center rounded-full transition-transform group-hover:scale-105">
            <ArrowUpRight className="size-6" aria-hidden />
          </span>
          <img
            src="/brand/logos/abanaziri-mark-gold.svg"
            alt=""
            width={200}
            height={300}
            className="h-10 w-auto self-start"
          />
          <span>
            <span className="display-2 block max-w-64">Constellation live</span>
            <span className="mt-3 flex items-center gap-3 text-lg">
              <span className="flex -space-x-2" aria-hidden>
                {faces.map((name) => (
                  <Photo
                    key={name}
                    name={name}
                    decorative
                    position="50% 25%"
                    sizes="48px"
                    className="border-ivory size-10 rounded-full border-2"
                  />
                ))}
              </span>
              ✝ {lights.count.toLocaleString("en-AU")} lights
            </span>
          </span>
        </Link>
      </div>
    </>
  );
}

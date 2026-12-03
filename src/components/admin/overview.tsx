import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Constellation } from "@/components/patterns/constellation";
import { btnClass, CountUp } from "@/components/site/ui";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AustraliaMap } from "./australia-map";
import { Panel } from "./kit";
import type { ScreenKey } from "./nav";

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
    <div className="h-18 max-w-28 min-w-0 flex-1">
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

const quick: { to: ScreenKey; label: string }[] = [
  { to: "events", label: "New event" },
  { to: "words", label: "New word" },
  { to: "testimonies", label: "New testimony" },
  { to: "gallery", label: "Add photos" },
];

export function Overview() {
  const { content } = useStore();
  const { members, giving, prayers, applications, events, lights } = content;
  const total = giving.donations.reduce((sum, d) => sum + d.amount, 0);
  const paid = members.filter((m) => m.paid).length;
  const paidPercent = members.length ? Math.round((paid / members.length) * 100) : 0;
  const goal = Math.round(goals.reduce((s, g) => s + g.value, 0) / goals.length);
  const waiting = applications.filter((a) => a.stage === "New" || a.stage === "Committee review");
  const oldest = Math.max(0, ...waiting.map((a) => a.daysWaiting));
  const next = events.find((e) => e.featured) ?? events[0];
  const guests = next?.rsvps.reduce((s, r) => s + r.guests, 0) ?? 0;
  const regions = new Map<string, number>();
  members.forEach((m) => regions.set(m.region, (regions.get(m.region) ?? 0) + 1));

  const kpis = [
    { label: "Members", value: members.length, bars: [18, 20, 21, 23, members.length], unit: "" },
    { label: "Giving this month", value: total, bars: [120, 150, 135, 180, total], unit: "$" },
    {
      label: "Prayer requests",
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="display-2">Dashboard</h1>
        <details className="relative">
          <summary className={btnClass("deep", "cursor-pointer list-none")}>
            <Plus className="size-4.5" aria-hidden /> Quick create
          </summary>
          <ul className="bg-card shadow-lift absolute right-0 z-20 mt-2 w-52 rounded-2xl p-2">
            {quick.map((q) => (
              <li key={q.to}>
                <Link
                  to="/admin/$screen"
                  params={{ screen: q.to }}
                  className="hover:bg-muted block rounded-xl px-4 py-3"
                >
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {kpis.map((k) => (
          <Panel key={k.label} className="flex min-w-72 items-end justify-between gap-3 md:min-w-0">
            <div>
              <h2 className="text-muted-foreground font-sans text-[.9375rem] font-normal">
                {k.label}
              </h2>
              <p className="font-display mt-1 text-4xl font-medium">
                {k.unit}
                <CountUp to={k.value} />
              </p>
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
            {paid} of {members.length} members gave $20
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
                <span className="bg-teal size-2 rounded-full dark:bg-[#5FB3BD]" aria-hidden />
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
          <AustraliaMap counts={regions} />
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
              <span className="text-ivory/80">Oldest: day {oldest} of 30</span>
            </span>
          </Link>
          <Link
            to="/admin/$screen"
            params={{ screen: "events" }}
            className="flex items-center gap-5 rounded-[3rem] bg-[#1a4e56] p-4 pr-8 text-white"
          >
            <Ring value={guests / 100} label={String(guests)} color="#7CC6CF" />
            <span>
              <span className="block text-lg font-semibold">Next event: {next?.title}</span>
              <span className="text-white/85">{guests} guests so far</span>
            </span>
          </Link>
        </div>
        <Link
          to="/admin/$screen"
          params={{ screen: "constellation" }}
          className={cn(
            "from-teal to-deep text-ivory relative isolate flex min-h-52 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-linear-160 p-6",
          )}
        >
          <span className="absolute inset-0 -z-10">
            <Constellation edge="right" density={1.3} />
          </span>
          <ArrowUpRight className="absolute top-5 right-5 size-7" aria-hidden />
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
                {["bg-gold", "bg-[#7CC6CF]", "bg-ivory"].map((c) => (
                  <span key={c} className={cn("border-deep size-8 rounded-full border-2", c)} />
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

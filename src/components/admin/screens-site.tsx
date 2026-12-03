import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Constellation } from "@/components/patterns/constellation";
import { btnClass, LightsCounter } from "@/components/site/ui";
import { rw } from "@/content/i18n";
import type { HomeSettings, PatternKind, SiteSettings } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { downloadCsv, inputClass, Label, Panel, PreviewButton, shrinkImage, Toggle } from "./kit";
import { StatsEditor } from "./record-editor";

const patterns: PatternKind[] = ["none", "rosette", "rising", "grid", "imigongo", "constellation"];

const tiles = {
  rosette: "urumuri-rosette",
  rising: "kuzamuka-rising",
  grid: "umusaraba-grid",
  imigongo: "imigongo-cross",
};

function VideoSlot({
  label,
  src,
  portrait = false,
  onChange,
}: {
  label: string;
  src: string;
  portrait?: boolean;
  onChange: (path: string) => void;
}) {
  const [trial, setTrial] = useState("");
  return (
    <div>
      <Label text={`${label} file path`}>
        <input value={src} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      </Label>
      <video
        key={trial || src}
        src={trial || src}
        muted
        playsInline
        controls
        preload="metadata"
        className={cn(
          "mt-3 rounded-2xl bg-black object-cover",
          portrait ? "aspect-[9/16] h-56" : "aspect-video w-full",
        )}
      />
      <label className={btnClass("outline", "has-focus-visible:outline-gold mt-3 cursor-pointer")}>
        Try a new video
        <input
          type="file"
          accept="video/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (trial) URL.revokeObjectURL(trial);
            setTrial(URL.createObjectURL(file));
          }}
        />
      </label>
      {trial && (
        <p className="text-muted-foreground mt-2 text-sm">
          Preview only. To publish it, place the file in public/media/ under the name above.
        </p>
      )}
    </div>
  );
}

export function Homepage() {
  const { content, update } = useStore();
  const { home } = content;
  const [dragged, setDragged] = useState<number | null>(null);
  const set = (change: Partial<HomeSettings>) => update("home", (h) => ({ ...h, ...change }));
  const move = (from: number, to: number) => {
    if (to < 0 || to >= home.sections.length) return;
    const sections = [...home.sections];
    const [s] = sections.splice(from, 1);
    if (s) sections.splice(to, 0, s);
    set({ sections });
  };
  const setSection = (i: number, change: Partial<HomeSettings["sections"][number]>) =>
    set({ sections: home.sections.map((s, j) => (i === j ? { ...s, ...change } : s)) });
  const text = (key: "eyebrow" | "titleTop" | "titleGold" | "titleEnd" | "text", label: string) => (
    <Label text={label}>
      <input
        value={home[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        className={inputClass}
      />
    </Label>
  );

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.15fr_1fr]">
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="display-3">Sections</h2>
          <PreviewButton path="/" />
        </div>
        <p className="text-muted-foreground mb-4">Drag to reorder, or use the arrows.</p>
        <ol className="grid gap-2">
          {home.sections.map((s, i) => (
            <li
              key={s.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragged !== null) move(dragged, i);
                setDragged(null);
              }}
              className={cn(
                "border-border bg-background rounded-2xl border p-3",
                dragged === i && "opacity-40",
                !s.visible && "opacity-65",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  draggable
                  onDragStart={() => setDragged(i)}
                  onDragEnd={() => setDragged(null)}
                  className="cursor-grab p-2 max-md:hidden"
                  title="Drag to reorder"
                >
                  <GripVertical className="text-muted-foreground size-5" aria-hidden />
                </span>
                <span className="flex-1 font-medium">{s.label}</span>
                <button
                  type="button"
                  disabled={i === 0}
                  onClick={() => move(i, i - 1)}
                  aria-label={`Move ${s.label} up`}
                  className="hover:bg-muted grid size-11 place-items-center rounded-full disabled:opacity-30"
                >
                  <ChevronUp className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  disabled={i === home.sections.length - 1}
                  onClick={() => move(i, i + 1)}
                  aria-label={`Move ${s.label} down`}
                  className="hover:bg-muted grid size-11 place-items-center rounded-full disabled:opacity-30"
                >
                  <ChevronDown className="size-5" aria-hidden />
                </button>
                <Toggle
                  hideLabel
                  label={`Show ${s.label}`}
                  checked={s.visible}
                  onChange={(visible) => setSection(i, { visible })}
                />
              </div>
              <div
                role="group"
                aria-label={`Pattern for ${s.label}`}
                className="mt-2 grid grid-cols-6 gap-1.5"
              >
                {patterns.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={s.pattern === p}
                    aria-label={p}
                    title={p}
                    onClick={() => setSection(i, { pattern: p })}
                    className={cn(
                      "bg-deep text-gold relative isolate h-11 overflow-hidden rounded-lg",
                      s.pattern === p && "ring-gold ring-3",
                    )}
                  >
                    {p === "none" ? (
                      <span className="text-ivory text-xs">None</span>
                    ) : p === "constellation" ? (
                      <svg viewBox="0 0 80 44" className="absolute inset-0 size-full" aria-hidden>
                        <path
                          d="M8 32 24 12 42 26 58 9 72 30 42 26M24 12 58 9"
                          fill="none"
                          stroke="#5FB3BD"
                          strokeOpacity=".7"
                        />
                        <path
                          d="M8 28v9M5 31h6M24 8v9M21 11h6M42 22v9M39 25h6M58 5v9M55 8h6M72 26v9M69 29h6"
                          stroke="currentColor"
                          strokeWidth="2.4"
                        />
                      </svg>
                    ) : (
                      <img
                        src={`/brand/patterns/tile-${tiles[p]}-deep.svg`}
                        alt=""
                        className="absolute inset-0 size-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Panel>
      <div className="grid gap-4">
        <Panel>
          <h2 className="display-3 mb-4">Hero words</h2>
          <div className="grid gap-3">
            {text("eyebrow", "Small pill")}
            {text("titleTop", "Line 1")}
            {text("titleGold", "Line 2, in gold")}
            {text("titleEnd", "Line 3")}
            {text("text", "Text")}
            <Label text="Film chapters (separate with commas)">
              <input
                defaultValue={home.chapters.join(", ")}
                onBlur={(e) => {
                  const chapters = e.target.value
                    .split(",")
                    .map((c) => c.trim())
                    .filter(Boolean);
                  if (chapters.length) set({ chapters });
                }}
                className={inputClass}
              />
            </Label>
            <StatsEditor stats={home.stats} onChange={(stats) => set({ stats })} />
          </div>
        </Panel>
        <Panel>
          <h2 className="display-3 mb-4">Hero film</h2>
          <div className="grid gap-6">
            <VideoSlot
              label="Desktop"
              src={home.videoDesktop}
              onChange={(videoDesktop) => set({ videoDesktop })}
            />
            <VideoSlot
              label="Phone (9:16)"
              portrait
              src={home.videoPhone}
              onChange={(videoPhone) => set({ videoPhone })}
            />
            <div>
              <p className="mb-2 text-sm font-medium">Poster</p>
              <img
                src={home.poster}
                alt="Current hero poster"
                className="aspect-video w-full rounded-2xl object-cover"
              />
              <label
                className={btnClass(
                  "outline",
                  "has-focus-visible:outline-gold mt-3 cursor-pointer",
                )}
              >
                Upload a new poster
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    shrinkImage(file, 1600).then(
                      (poster) => {
                        set({ poster });
                        toast.success("The new poster is live.");
                      },
                      () => toast.error("That file could not be read as a picture."),
                    );
                  }}
                />
              </label>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function ConstellationScreen() {
  const { content, update, addLight } = useStore();
  const { lights } = content;
  const rules = [
    ["prayer", "A prayer is posted"],
    ["gift", "A gift is made"],
    ["member", "Someone asks to join"],
    ["rsvp", "Someone saves a place"],
  ] as const;
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.6fr_1fr]">
      <section className="bg-deep text-ivory relative isolate grid min-h-[26rem] place-items-center overflow-hidden rounded-[1.25rem] p-6 text-center">
        <div className="absolute inset-0 -z-10">
          <Constellation edge="all" density={1.3} />
        </div>
        <div>
          <LightsCounter className="font-display text-4xl" />
          <div className="mt-6">
            <button
              type="button"
              className={btnClass("gold")}
              disabled={!lights.sources.prayer}
              onClick={() => addLight("prayer")}
            >
              Add a test light
            </button>
          </div>
        </div>
      </section>
      <div className="grid gap-4">
        <Panel>
          <h2 className="display-3 mb-2">A light is added when</h2>
          {rules.map(([key, label]) => (
            <div key={key}>
              <Toggle
                label={label}
                checked={lights.sources[key]}
                onChange={(on) =>
                  update("lights", (l) => ({ ...l, sources: { ...l.sources, [key]: on } }))
                }
              />
            </div>
          ))}
        </Panel>
        <Panel>
          <Label text="Counter">
            <input
              type="number"
              min={0}
              value={lights.count}
              onChange={(e) =>
                update("lights", (l) => ({ ...l, count: Math.max(0, Number(e.target.value)) }))
              }
              className={inputClass}
            />
          </Label>
          <h2 className="display-3 mt-6">Recent lights</h2>
          {lights.recent.length ? (
            <ul className="mt-2">
              {lights.recent.map((r) => (
                <li
                  key={r.id}
                  className="border-border flex items-center justify-between border-t py-1"
                >
                  <span>
                    {r.source}, {new Date(r.at).toLocaleTimeString("en-AU", { timeStyle: "short" })}
                  </span>
                  <button
                    type="button"
                    className="text-destructive min-h-11 font-medium"
                    onClick={() =>
                      update("lights", (l) => ({
                        ...l,
                        count: Math.max(0, l.count - 1),
                        recent: l.recent.filter((x) => x.id !== r.id),
                      }))
                    }
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground mt-2">None yet in this browser.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function GivingScreen() {
  const { content, update } = useStore();
  const { giving } = content;
  const byFund = giving.funds
    .map((fund) => ({
      fund,
      total: giving.donations.filter((d) => d.fund === fund).reduce((s, d) => s + d.amount, 0),
    }))
    .sort((a, b) => b.total - a.total);
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Panel>
        <h2 className="display-3">Gifts by fund</h2>
        <div className="mt-4 h-72" role="img" aria-label="Bar chart of gifts by fund, listed below">
          <ResponsiveContainer>
            <BarChart data={byFund} layout="vertical" margin={{ right: 52 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="fund"
                width={150}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--foreground)", fontSize: 14 }}
              />
              <Bar
                dataKey="total"
                maxBarSize={18}
                radius={[0, 4, 4, 0]}
                className="fill-teal dark:fill-[#5FB3BD]"
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="total"
                  position="right"
                  formatter={(v: number) => `$${v}`}
                  fill="var(--foreground)"
                  fontSize={14}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="display-3">Give page</h2>
          <PreviewButton path="/give" />
        </div>
        <div className="grid gap-3">
          {giving.tiers.map((tier, i) => {
            const set = (change: Partial<typeof tier>) =>
              update("giving", (g) => ({
                ...g,
                tiers: g.tiers.map((x, j) => (i === j ? { ...x, ...change } : x)),
              }));
            return (
              <div key={i} className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  aria-label={`Amount ${i + 1}`}
                  value={tier.amount}
                  onChange={(e) => set({ amount: Number(e.target.value) })}
                  className={cn(inputClass, "w-24 shrink-0")}
                />
                <input
                  aria-label={`What $${tier.amount} does`}
                  value={tier.impact}
                  onChange={(e) => set({ impact: e.target.value })}
                  className={inputClass}
                />
              </div>
            );
          })}
          <h3 className="mt-3 font-sans text-base font-semibold">Where gifts go (%)</h3>
          <div className="grid grid-cols-2 gap-3">
            {giving.breakdown.map((b, i) => (
              <Label key={b.label} text={b.label}>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="[00]"
                  value={b.percent ?? ""}
                  onChange={(e) =>
                    update("giving", (g) => ({
                      ...g,
                      breakdown: g.breakdown.map((x, j) =>
                        i === j
                          ? { ...x, percent: e.target.value === "" ? null : Number(e.target.value) }
                          : x,
                      ),
                    }))
                  }
                  className={inputClass}
                />
              </Label>
            ))}
          </div>
        </div>
      </Panel>
      <Panel className="xl:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="display-3">Donations</h2>
          <button
            type="button"
            className="text-link min-h-11 px-2 font-medium underline underline-offset-4"
            onClick={() =>
              downloadCsv("donations", [
                ["Name", "Amount", "Fund", "Frequency", "When"],
                ...giving.donations.map((d) => [d.name, d.amount, d.fund, d.frequency, d.at]),
              ])
            }
          >
            Export CSV
          </button>
        </div>
        <ul className="mt-2">
          {giving.donations.map((d) => (
            <li
              key={d.id}
              className="border-border grid grid-cols-[1fr_auto] gap-x-4 border-t py-3 md:grid-cols-[1fr_1.4fr_7rem_8rem_5rem]"
            >
              <span className="font-medium">{d.name}</span>
              <span className="text-muted-foreground max-md:order-last">{d.fund}</span>
              <span className="text-muted-foreground max-md:hidden">{d.frequency}</span>
              <span className="text-muted-foreground max-md:hidden">{d.at}</span>
              <span className="text-right font-semibold">${d.amount}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function Translations() {
  const { content, update } = useStore();
  const [find, setFind] = useState("");
  const keys = [...new Set([...Object.keys(rw), ...Object.keys(content.translations)])].filter(
    (k) => k.toLowerCase().includes(find.toLowerCase()),
  );
  return (
    <Panel>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-sm">
          <Label text="Find a phrase, or type a new one exactly as it appears on the site">
            <input value={find} onChange={(e) => setFind(e.target.value)} className={inputClass} />
          </Label>
        </div>
        <PreviewButton path="/" />
      </div>
      <ul>
        {(find.trim() && !keys.includes(find.trim()) ? [find.trim(), ...keys] : keys).map((en) => (
          <li
            key={en}
            className="border-border grid items-center gap-x-4 gap-y-1 border-t py-2 sm:grid-cols-2"
          >
            <span>{en}</span>
            <input
              lang="rw"
              aria-label={`Kinyarwanda for ${en}`}
              defaultValue={content.translations[en] ?? rw[en] ?? ""}
              placeholder="[RW TO TRANSLATE]"
              onBlur={(e) => {
                const value = e.target.value.trim();
                if (value !== (content.translations[en] ?? rw[en] ?? ""))
                  update("translations", (all) => ({ ...all, [en]: value }));
              }}
              className={inputClass}
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function SettingsScreen() {
  const { content, update, reset } = useStore();
  const { site } = content;
  const set = (change: Partial<SiteSettings>) => update("site", (s) => ({ ...s, ...change }));
  const fields = [
    ["address", "Address"],
    ["email", "Email"],
    ["phone", "Phone and WhatsApp"],
    ["gatheringTimes", "Gathering times"],
    ["facebook", "Facebook link"],
    ["instagram", "Instagram link"],
    ["youtube", "YouTube link"],
    ["whatsapp", "WhatsApp link"],
  ] as const;
  const links: readonly string[] = ["facebook", "instagram", "youtube", "whatsapp"];
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Panel>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="display-3">Contact details</h2>
          <PreviewButton path="/contact" />
        </div>
        <div className="grid gap-3">
          {fields.map(([key, label]) => (
            <Label key={key} text={label}>
              <input
                value={site[key]}
                type={links.includes(key) ? "url" : "text"}
                placeholder={links.includes(key) ? "https://" : ""}
                onChange={(e) => set({ [key]: e.target.value })}
                className={inputClass}
              />
            </Label>
          ))}
        </div>
      </Panel>
      <div className="grid gap-4">
        <Panel>
          <h2 className="display-3 mb-2">Welcome animation</h2>
          <Toggle
            label="Show the logo loader on a first visit"
            checked={site.loaderEnabled}
            onChange={(loaderEnabled) => set({ loaderEnabled })}
          />
        </Panel>
        <Panel>
          <h2 className="display-3">Start again</h2>
          <p className="text-muted-foreground mt-2 mb-4">
            Removes every change made in this browser, including uploaded photos and test messages.
          </p>
          <details>
            <summary className="text-destructive min-h-11 w-fit py-2 font-medium">
              Reset the demo data
            </summary>
            <button
              type="button"
              className={btnClass("outline", "text-destructive mt-2")}
              onClick={() => void reset().then(() => toast.success("The demo data is back."))}
            >
              Yes, remove my changes
            </button>
          </details>
        </Panel>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { CrossIcon } from "@/components/patterns/mark";
import type { Prayer } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { prayedFn } from "@/server-fns/public";

const KEY = "abanaziri:prayed";
const prayedIds = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
};

/** "I prayed" counts once per visitor: the server keeps the count, the browser remembers the tap. */
export function PrayerCard({ prayer }: { prayer: Prayer }) {
  const { t } = useStore();
  const [prayed, setPrayed] = useState(false);
  const [count, setCount] = useState(prayer.prayed);
  useEffect(() => setPrayed(prayedIds().includes(prayer.id)), [prayer.id]);
  useEffect(() => setCount(prayer.prayed), [prayer.prayed]);
  const toggle = () => {
    if (prayed) return;
    setPrayed(true);
    setCount((n) => n + 1);
    try {
      localStorage.setItem(KEY, JSON.stringify([...prayedIds(), prayer.id].slice(-500)));
    } catch {
      // Not remembered on this device; the server still counts it once.
    }
    prayedFn({ data: { id: prayer.id } }).then(
      (r) => setCount(r.count),
      () => setCount((n) => n - 1),
    );
  };
  const answered = prayer.status === "answered";
  return (
    <article
      className={cn(
        "rounded-card bg-card border-border/70 relative overflow-hidden border p-6",
        answered && "border-gold pt-14",
      )}
    >
      {answered && (
        <p className="bg-gold text-deep absolute inset-x-0 top-0 flex items-center gap-2 px-6 py-1.5 font-semibold">
          <CrossIcon className="size-3.5" /> {t("Praise report")}
        </p>
      )}
      <header className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-semibold">{prayer.name}</h3>
        <span className="text-muted-foreground text-sm">{prayer.at}</span>
      </header>
      <p className="mt-3 text-[1.0625rem] leading-7">{prayer.text}</p>
      <footer className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-link text-[.9375rem]">
          {t(prayer.category)}
          {prayer.sample && <span className="text-muted-foreground"> · Sample</span>}
        </span>
        <span className="relative">
          <button
            type="button"
            aria-pressed={prayed}
            onClick={toggle}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full border px-4.5 font-medium transition-colors",
              prayed ? "bg-gold text-deep border-gold" : "border-border hover:border-gold",
            )}
          >
            <span aria-hidden>🙏</span> {t("I prayed")} · {count}
          </button>
          {prayed && (
            <CrossIcon className="text-gold pointer-events-none absolute -top-1 right-6 size-4 animate-[float-cross_1.2s_ease-out_forwards]" />
          )}
        </span>
      </footer>
    </article>
  );
}

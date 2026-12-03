import { useEffect, useState } from "react";

const units = [
  ["days", 86_400_000, Infinity],
  ["hours", 3_600_000, 24],
  ["minutes", 60_000, 60],
  ["seconds", 1000, 60],
] as const;

/** Live countdown. Shows dashes until the date is confirmed. */
export function Countdown({ date }: { date: string | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!date) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [date]);
  const left = date && now !== null ? Math.max(0, new Date(date).getTime() - now) : null;
  return (
    <dl className="flex gap-2 sm:gap-3" role="timer">
      {units.map(([label, ms, wrap]) => (
        <div
          key={label}
          className="bg-tint flex min-w-16 flex-col-reverse rounded-2xl px-2 py-3 text-center sm:min-w-20"
        >
          <dt className="text-muted-foreground text-sm">{label}</dt>
          <dd className="font-display text-link text-3xl tabular-nums">
            {left === null
              ? "––"
              : String(Math.floor(left / ms) % (wrap === Infinity ? 1e9 : wrap)).padStart(2, "0")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

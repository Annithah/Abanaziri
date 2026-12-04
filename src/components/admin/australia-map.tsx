import { useState } from "react";

/** Simplified outlines as longitude,latitude pairs, so regions stay recognisable at card size. */
const states: Record<string, string> = {
  "Western Australia":
    "129,-14.9 128.2,-14.8 126.8,-13.9 125.2,-14.6 124.4,-15.6 123.6,-17.3 122.2,-17.4 121.5,-19.1 119,-20 116.8,-20.6 114.9,-21.7 113.7,-22.6 113.5,-24.4 114.2,-26.3 114.2,-27.8 115,-30 115.7,-31.9 115,-33.6 116,-34.8 117.9,-35.1 119.9,-34 121.9,-33.8 123.6,-33.9 124.3,-33 126.1,-32.2 129,-31.7",
  "Northern Territory":
    "129,-14.9 129.7,-15 130.2,-13 130.8,-12.4 132.6,-12.1 132.7,-11.3 135.2,-12.2 136.8,-12.2 136,-13.4 135.5,-14.9 137,-15.9 138,-16.6 138,-26 129,-26",
  "South Australia":
    "129,-26 141,-26 141,-38 140,-37.4 139.7,-36.2 138.2,-35.6 138.5,-34.7 137.8,-33 137,-33.8 135.9,-34.9 135.2,-34.5 134.2,-32.9 132.2,-32 131.1,-31.5 129,-31.7",
  Queensland:
    "138,-16.6 139.3,-17.5 140.8,-17.5 141.6,-15 141.6,-12.9 142.5,-10.8 143.5,-12.8 143.8,-14.3 145.3,-15 146,-17.5 146.3,-18.8 148,-19.9 149.2,-21.2 150.8,-23.3 152.9,-25.2 153.1,-27 153.5,-28.2 152,-28.5 151.3,-28.8 149,-29 141,-29 141,-26 138,-26",
  "New South Wales":
    "141,-29 149,-29 151.3,-28.8 152,-28.5 153.5,-28.2 153,-30.8 152.5,-32.3 151.3,-33.6 150.2,-35.9 149.9,-37.5 148.2,-36.8 147,-36.1 144.9,-36.1 143.3,-35 141,-34",
  Victoria:
    "141,-34 143.3,-35 144.9,-36.1 147,-36.1 148.2,-36.8 149.9,-37.5 147.8,-38 146.4,-39 145,-38.3 143.6,-38.8 141,-38",
  Tasmania: "144.7,-40.7 146.5,-41.1 148.3,-40.9 148.2,-42.2 147,-43.6 146,-43.5 145.2,-42.3",
};
const rwanda =
  "28.9,-2.7 29.3,-1.5 29.8,-1.4 30.4,-1.1 30.8,-1.9 30.9,-2.3 30.5,-2.4 29.9,-2.6 29.7,-2.8 29.3,-2.8";

const project = (pairs: string, k: number) =>
  pairs
    .split(" ")
    .map((p) => {
      const [lon = 0, lat = 0] = p.split(",").map(Number);
      return `${(lon * k).toFixed(1)},${(-lat * k * 1.12).toFixed(1)}`;
    })
    .join(" ");

export function AustraliaMap({ counts }: { counts: Map<string, number> }) {
  const top = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Queensland";
  const [active, setActive] = useState(top);
  const max = Math.max(1, ...counts.values());
  return (
    <div className="relative h-full min-h-48 pt-12">
      <svg
        viewBox="1125 112 417 384"
        className="h-full w-full"
        role="img"
        aria-label="Members by region"
      >
        {Object.entries(states).map(([name, pairs]) => {
          const n = counts.get(name) ?? 0;
          return (
            <polygon
              key={name}
              points={project(pairs, 10)}
              className="fill-teal stroke-card dark:fill-[#5FB3BD]"
              strokeWidth={active === name ? 5 : 2.5}
              strokeLinejoin="round"
              fillOpacity={n ? 0.3 + 0.7 * (n / max) : 0.12}
              onMouseEnter={() => setActive(name)}
            />
          );
        })}
      </svg>
      <p className="bg-deep text-ivory pointer-events-none absolute top-0 right-0 rounded-xl px-3.5 py-2 text-sm">
        <span className="block font-semibold">{active}</span>
        {counts.get(active) ?? 0} members
      </p>
      <div className="absolute bottom-0 left-0 flex items-center gap-2 text-sm">
        <svg viewBox="28.5 1 2.8 2.3" className="h-9" aria-hidden>
          <polygon points={project(rwanda, 1)} className="fill-gold" />
        </svg>
        Rwanda: {counts.get("Rwanda") ?? 0}
      </div>
    </div>
  );
}

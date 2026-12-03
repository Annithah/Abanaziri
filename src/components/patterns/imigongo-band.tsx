import { useId } from "react";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { CROSS_PATH } from "./brand-paths";

const UNIT = 96;

function zigzag(units: number, base: number) {
  return Array.from(
    { length: units * 2 + 1 },
    (_, i) => `${i * (UNIT / 2)},${i % 2 ? base - 38 : base}`,
  ).join(" ");
}

interface ImigongoBandProps {
  className?: string;
  /** Slides sideways very slowly (40s loop), like a woven basket. */
  moving?: boolean;
  units?: number;
}

/** Imigongo Cross: Rwandan heritage meeting faith. Zigzag = currentColor, second line = gold. */
export function ImigongoBand({ className, moving = true, units = 22 }: ImigongoBandProps) {
  const ref = useInView<HTMLDivElement>(0.02);
  const strip = (key: string) => (
    <svg
      key={key}
      viewBox={`0 0 ${units * UNIT} 76`}
      className="h-full shrink-0"
      style={{ aspectRatio: `${units * UNIT} / 76` }}
    >
      <polyline
        points={zigzag(units, 46)}
        pathLength={1}
        className="imigongo-line"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeMiterlimit="10"
      />
      <polyline
        points={zigzag(units, 62)}
        pathLength={1}
        className="imigongo-line"
        fill="none"
        stroke="#C9A13B"
        strokeWidth="2.5"
        strokeMiterlimit="10"
      />
      {Array.from({ length: units }, (_, i) => (
        <g key={i} transform={`translate(${i * UNIT + 48} 46) scale(.7)`}>
          <path
            d={CROSS_PATH}
            className="imigongo-cross"
            style={{ "--i": i }}
            fill={i % 2 ? "currentColor" : "#C9A13B"}
          />
        </g>
      ))}
    </svg>
  );
  return (
    <div
      ref={ref}
      className={cn("imigongo pointer-events-none h-14 w-full overflow-hidden", className)}
      aria-hidden
    >
      <div className={cn("flex h-full w-max", moving && "animate-marquee")}>
        {strip("a")}
        {moving && strip("b")}
      </div>
    </div>
  );
}

/** Static imigongo tile for filling small shapes such as programme pills. */
export function ImigongoFill({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg className={cn("pointer-events-none absolute inset-0 size-full", className)} aria-hidden>
      <defs>
        <pattern
          id={id}
          width="96"
          height="80"
          patternUnits="userSpaceOnUse"
          patternTransform="scale(.6)"
        >
          <polyline points="-4,52 48,14 100,52" fill="none" stroke="currentColor" strokeWidth="7" />
          <polyline
            points="-4,70 48,32 100,70"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path d={CROSS_PATH} transform="translate(48 54) scale(.7)" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

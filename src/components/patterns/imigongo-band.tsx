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

/** Imigongo Cross: Rwandan heritage meeting faith. Colours: --pattern-* in styles.css. */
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
        stroke="var(--pattern-line)"
        strokeWidth="7"
        strokeMiterlimit="10"
      />
      <polyline
        points={zigzag(units, 62)}
        pathLength={1}
        className="imigongo-line"
        fill="none"
        stroke="var(--pattern-line)"
        strokeWidth="2.5"
        strokeMiterlimit="10"
      />
      {Array.from({ length: units }, (_, i) => (
        <g key={i} transform={`translate(${i * UNIT + 48} 46) scale(.7)`}>
          <path
            d={CROSS_PATH}
            className="imigongo-cross"
            style={{ "--i": i }}
            fill="var(--pattern-cross)"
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

import { useId } from "react";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { CROSS_PATH, SWOOSH_PATH } from "./brand-paths";

interface RosetteProps {
  className?: string;
  /** Idle rotation, one turn every 60 seconds. */
  spin?: boolean;
  /** 0–4: how many swooshes are filled with gold. Omit for a solid rosette in currentColor. */
  fill?: number;
  /** One full turn and four gold lights sent outward (Give success). */
  celebrate?: boolean;
  crossClassName?: string;
}

const PETALS = [0, 1, 2, 3] as const;
const PETAL_TRANSFORM = "translate(4 -58) scale(.34) translate(-890 -635)";

/** Urumuri Rosette: the Good News going out to the four corners of the world (Mark 16:15). */
export function Rosette({
  className,
  spin = true,
  fill,
  celebrate = false,
  crossClassName,
}: RosetteProps) {
  const ref = useInView<SVGSVGElement>(0.1);
  const id = useId();
  return (
    <svg
      ref={ref}
      viewBox="-66 -66 132 132"
      className={cn("rosette overflow-visible", celebrate && "celebrate", className)}
      aria-hidden
    >
      <g className="rosette-hover">
        <g className={spin ? "rosette-spin" : undefined}>
          {PETALS.map((i) => {
            const level = fill === undefined ? 1 : Math.min(1, Math.max(0, fill - i));
            return (
              <g key={i} transform={`rotate(${i * 90})`}>
                <g className="rosette-petal" style={{ "--i": i }}>
                  {fill === undefined ? (
                    <path d={SWOOSH_PATH} transform={PETAL_TRANSFORM} fill="currentColor" />
                  ) : (
                    <>
                      <clipPath id={`${id}-${i}`}>
                        <circle
                          r={level === 0 ? 0 : 12 + level * 54}
                          style={{ transition: "r .7s cubic-bezier(.2,.7,.2,1)" }}
                        />
                      </clipPath>
                      <path
                        d={SWOOSH_PATH}
                        transform={PETAL_TRANSFORM}
                        fill="currentColor"
                        fillOpacity=".12"
                        stroke="currentColor"
                        strokeOpacity=".7"
                        strokeWidth="3"
                      />
                      <g clipPath={`url(#${id}-${i})`}>
                        <path d={SWOOSH_PATH} transform={PETAL_TRANSFORM} fill="#C9A13B" />
                      </g>
                    </>
                  )}
                </g>
              </g>
            );
          })}
        </g>
        <path
          d={CROSS_PATH}
          transform="scale(.75)"
          className={cn("rosette-cross", crossClassName)}
          fill="currentColor"
        />
      </g>
      {celebrate &&
        PETALS.map((i) => (
          <circle
            key={i}
            r="3"
            fill="#C9A13B"
            style={{ "--r": `${i * 90 + 45}deg`, animation: "corner-light 1.8s .5s ease-out both" }}
          />
        ))}
    </svg>
  );
}

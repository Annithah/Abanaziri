import { useEffect, useId, useRef } from "react";
import { prefersReducedMotion } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { ARC_PATH, SWOOSH_PATH } from "./brand-paths";

const W = 200;
const H = 260;

/**
 * Kuzamuka Rising: many lives rising toward the Cross. Colour comes from currentColor.
 * Keep it subtle: the wrapper caps opacity so it never competes with text.
 */
export function RisingField({ className }: { className?: string }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  // Rises a little faster than the content (×0.3).
  useEffect(() => {
    const el = root.current;
    const inner = layer.current;
    if (!el || !inner || prefersReducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * 0.3;
      inner.style.transform = `translate3d(0, ${Math.max(-220, Math.min(220, offset))}px, 0)`;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const unit = (x: number, y: number, arc = "currentColor") => (
    <g transform={`translate(${x} ${y}) scale(.34)`}>
      <path d={ARC_PATH} transform="translate(-865 -527)" fill={arc} />
      <path
        d={SWOOSH_PATH}
        transform="translate(-865 -527)"
        fill="currentColor"
        fillOpacity={0.55}
      />
    </g>
  );

  return (
    <div
      ref={root}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden opacity-[.16]",
        className,
      )}
      aria-hidden
    >
      <div ref={layer} className="absolute inset-x-0 -inset-y-[240px]">
        <svg
          className="drift absolute inset-x-0 top-0 w-full"
          style={{
            height: `calc(100% + ${H}px)`,
            "--tile": `-${H}px`,
            animation: "drift-up 26s linear infinite",
          }}
        >
          <defs>
            <pattern id={id} width={W} height={H} patternUnits="userSpaceOnUse">
              {unit(30, 24)}
              {unit(130, 154)}
            </pattern>
            {[0, 1, 2].map((g) => (
              <pattern
                key={g}
                id={`${id}-g${g}`}
                width={W * 3}
                height={H * 2}
                patternUnits="userSpaceOnUse"
              >
                <path
                  d={ARC_PATH}
                  fill="#F6EB59"
                  transform={`translate(${30 + W * g + (g % 2) * 100} ${24 + (g % 2) * 130 + (g > 1 ? H : 0)}) scale(.34) translate(-865 -527)`}
                />
              </pattern>
            ))}
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
          {[0, 1, 2].map((g) => (
            <rect
              key={g}
              width="100%"
              height="100%"
              fill={`url(#${id}-g${g})`}
              opacity="0"
              style={{ animation: `glint 9s ${g * 3}s ease-in-out infinite` }}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

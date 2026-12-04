import { useEffect, useId, useRef } from "react";
import { prefersReducedMotion } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { ARC_PATH, SWOOSH_PATH } from "./brand-paths";

const W = 200;
const H = 260;

/**
 * Kuzamuka Rising: many lives rising toward the Cross. Gold and teal, for dark bands only.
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

  const unit = (x: number, y: number) => (
    <g transform={`translate(${x} ${y}) scale(.34)`}>
      <path d={ARC_PATH} transform="translate(-865 -527)" fill="#C9A13B" />
      <path d={SWOOSH_PATH} transform="translate(-865 -527)" fill="#3E8F99" />
    </g>
  );

  return (
    <div
      ref={root}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden opacity-[.15]",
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
            animation: "drift-up 60s linear infinite",
          }}
        >
          <defs>
            <pattern id={id} width={W} height={H} patternUnits="userSpaceOnUse">
              {unit(30, 24)}
              {unit(130, 154)}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
      </div>
    </div>
  );
}

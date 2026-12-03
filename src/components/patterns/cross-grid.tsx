import { useEffect, useId } from "react";
import { prefersReducedMotion, useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { CROSS_PATH } from "./brand-paths";

const TWINKLES = [
  [2, 3],
  [9, 1],
  [15, 6],
  [21, 2],
  [5, 8],
  [27, 5],
  [12, 11],
  [18, 10],
  [31, 9],
] as const;

/** Umusaraba Grid: a firm foundation of faith. Colour comes from currentColor. */
export function CrossGrid({ className }: { className?: string }) {
  const id = useId();
  const ref = useInView<HTMLDivElement>(0.05);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || prefersReducedMotion()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const leave = () => {
      el.style.setProperty("--mx", "-400px");
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [ref]);

  return (
    <div
      ref={ref}
      className={cn("cross-grid pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden
    >
      <svg className="cross-wave absolute inset-0 size-full opacity-[.2]">
        <defs>
          <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d={CROSS_PATH} transform="translate(12 12) scale(.55)" fill="currentColor" />
            <path
              d={CROSS_PATH}
              transform="translate(36 36) scale(.55)"
              fill="currentColor"
              opacity=".45"
            />
            <circle cx="36" cy="12" r="1.6" fill="currentColor" opacity=".6" />
            <circle cx="12" cy="36" r="1.6" fill="currentColor" opacity=".6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <svg className="cross-spot absolute inset-0 size-full opacity-90">
        <defs>
          <pattern id={`${id}-s`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d={CROSS_PATH} transform="translate(12 12) scale(.6)" fill="#C9A13B" />
            <path d={CROSS_PATH} transform="translate(36 36) scale(.6)" fill="#C9A13B" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-s)`} />
      </svg>
      <svg className="absolute inset-0 size-full">
        {TWINKLES.map(([x, y], i) => (
          <path
            key={i}
            d={CROSS_PATH}
            fill="#C9A13B"
            transform={`translate(${12 + x * 48} ${12 + y * 48}) scale(.6)`}
            style={{ animation: `twinkle ${5 + (i % 4)}s ${i * 0.9}s ease-in-out infinite` }}
            opacity=".15"
          />
        ))}
      </svg>
    </div>
  );
}

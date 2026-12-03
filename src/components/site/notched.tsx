import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Point = [x: number, y: number, radius?: number];

/** Turns a polygon into an SVG path whose corners are softened by each point's radius. */
export function roundedPath(points: Point[]): string {
  const n = points.length;
  let d = "";
  points.forEach(([x, y, radius = 12], i) => {
    const [px, py] = points[(i + n - 1) % n]!;
    const [nx, ny] = points[(i + 1) % n]!;
    const a = Math.hypot(px - x, py - y) || 1;
    const b = Math.hypot(nx - x, ny - y) || 1;
    const r = Math.min(radius, a / 2, b / 2);
    const from = `${(x + ((px - x) / a) * r).toFixed(1)} ${(y + ((py - y) / a) * r).toFixed(1)}`;
    const to = `${(x + ((nx - x) / b) * r).toFixed(1)} ${(y + ((ny - y) / b) * r).toFixed(1)}`;
    d += `${i ? "L" : "M"}${from}Q${x.toFixed(1)} ${y.toFixed(1)} ${to}`;
  });
  return `${d}Z`;
}

interface NotchedProps {
  children: ReactNode;
  className?: string;
  /** Outline for the current size. Must be a stable function. */
  shape: (width: number, height: number) => Point[];
}

/** Clips its content to a stepped silhouette that stays crisp at every size. */
export function Notched({ children, className, shape }: NotchedProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      el.style.clipPath = `path("${roundedPath(shape(el.offsetWidth, el.offsetHeight))}")`;
    };
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [shape]);
  return (
    <div ref={ref} className={cn("relative", className)}>
      {children}
    </div>
  );
}

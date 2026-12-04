import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

export const LIGHT_EVENT = "abanaziri:light";

type Edge = "right" | "bottom-left" | "top" | "all";

interface ConstellationProps {
  className?: string;
  /** Where the network is dense. It fades out into empty space away from this edge. */
  edge?: Edge;
  density?: number;
}

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  kind: "cross" | "dot" | "haze";
  gold: boolean;
  /** Flight from outside the canvas, then a pulse. Undefined for resting nodes. */
  born?: number;
  from?: { x: number; y: number };
  to?: { x: number; y: number };
}

const GOLD = "201, 161, 59";
/** Strength of the resting sky. A new light shines at full strength, then settles to this. */
const REST = 0.2;
const FLIGHT_MS = 1400;
const PULSE_MS = 2600;

/** 1 at the dense edge, 0 in the space still to be reached. */
function weight(edge: Edge, x: number, y: number) {
  if (edge === "right") return x;
  if (edge === "top") return 1 - y;
  if (edge === "bottom-left") return 1 - Math.hypot(x, 1 - y) / 1.35;
  return 0.55 + 0.45 * Math.abs(x - 0.5) * 2;
}

function drawCross(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const t = s * 0.3;
  ctx.fillRect(x - t / 2, y - s * 0.5, t, s * 1.1);
  ctx.fillRect(x - s * 0.42, y - s * 0.25, s * 0.84, t);
}

/**
 * Urusobe Constellation: the Good News passing from person to person. Line colour = currentColor.
 * Pauses off-screen, follows devicePixelRatio, and answers LIGHT_EVENT by flying in a gold cross
 * that links to its three nearest nodes.
 */
export function Constellation({ className, edge = "right", density = 1 }: ConstellationProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const still = prefersReducedMotion();
    let nodes: Node[] = [];
    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = false;
    let line = "62, 143, 153";
    const mouse = { x: -999, y: -999 };

    const readColour = () => {
      const probe = getComputedStyle(canvas).color;
      ctx.fillStyle = probe;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      line = `${r}, ${g}, ${b}`;
    };

    const seed = () => {
      const target = Math.round(Math.min(130, Math.max(26, (w * h) / 8200)) * density);
      nodes = [];
      for (let tries = 0; nodes.length < target && tries < target * 30; tries++) {
        const x = Math.random();
        const y = Math.random();
        const k = Math.max(0, weight(edge, x, y));
        if (Math.random() > k ** 2.1) continue;
        const roll = Math.random();
        const kind = roll < 0.42 ? "cross" : roll < 0.88 ? "dot" : "haze";
        nodes.push({
          x: x * w,
          y: y * h,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          size: kind === "cross" ? 6 + Math.random() * 8 : 1 + Math.random() * 2.4,
          alpha: 0.3 + 0.7 * k,
          kind,
          gold: Math.random() < 0.6,
        });
      }
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const reach = Math.min(150, Math.max(90, w / 6));
      for (const n of nodes) {
        if (n.born !== undefined && n.from && n.to) {
          const t = still ? 1 : Math.min(1, (now - n.born) / FLIGHT_MS);
          const e = 1 - (1 - t) ** 3;
          n.x = n.from.x + (n.to.x - n.from.x) * e;
          n.y = n.from.y + (n.to.y - n.from.y) * e - Math.sin(t * Math.PI) * 40;
          if (now - n.born > FLIGHT_MS + PULSE_MS) {
            delete n.from;
            delete n.to;
          }
        } else if (!still) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        if (a.kind === "haze") continue;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!;
          if (b.kind === "haze") continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > reach) continue;
          const near =
            Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y) < 130 ? 1 : 0;
          const alpha = (1 - d / reach) * Math.min(a.alpha, b.alpha);
          ctx.strokeStyle = near
            ? `rgba(${GOLD}, ${alpha})`
            : `rgba(${line}, ${0.14 + alpha * 0.06})`;
          ctx.lineWidth = near ? 1.2 : 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.gold ? GOLD : line}, ${n.born === undefined ? REST : 1})`;
        if (n.kind === "cross") drawCross(ctx, n.x, n.y, n.size);
        else {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.kind === "haze" ? n.size * 2.4 : n.size, 0, 7);
          ctx.fill();
        }
        if (n.born === undefined) continue;
        // A visitor's light: three gold links and a pulsing ring once it has landed.
        const landed = now - n.born - (still ? 0 : FLIGHT_MS);
        if (landed < 0) continue;
        const link = Math.min(1, landed / 500);
        nodes
          .filter((m) => m !== n && m.kind !== "haze")
          .sort((p, q) => Math.hypot(p.x - n.x, p.y - n.y) - Math.hypot(q.x - n.x, q.y - n.y))
          .slice(0, 3)
          .forEach((m) => {
            ctx.strokeStyle = `rgba(${GOLD}, .9)`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(n.x + (m.x - n.x) * link, n.y + (m.y - n.y) * link);
            ctx.stroke();
          });
        if (landed < PULSE_MS && !still) {
          const p = (landed % 900) / 900;
          ctx.strokeStyle = `rgba(201, 161, 59, ${1 - p})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 10 + p * 34, 0, 7);
          ctx.stroke();
        }
      }
    };

    const loop = (now: number) => {
      draw(now);
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const changed = Math.abs(r.width - w) > 60 || Math.abs(r.height - h) > 120;
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      readColour();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (changed) seed();
      start();
    };

    const addLight = () => {
      const anchors = nodes.filter((n) => n.alpha > 0.6 && n.kind !== "haze");
      const anchor = anchors[Math.floor(Math.random() * anchors.length)] ?? nodes[0];
      const to = {
        x: Math.min(w - 40, Math.max(40, (anchor?.x ?? w / 2) + (Math.random() - 0.5) * 90)),
        y: Math.min(h - 40, Math.max(40, (anchor?.y ?? h / 2) + (Math.random() - 0.5) * 90)),
      };
      const from = { x: w * 0.4, y: h + 30 };
      nodes.push({
        ...from,
        vx: 0.05,
        vy: -0.04,
        size: 20,
        alpha: 1,
        kind: "cross",
        gold: true,
        born: performance.now(),
        from,
        to,
      });
      start();
    };

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) {
        readColour();
        start();
      }
    });
    io.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener(LIGHT_EVENT, addLight);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener(LIGHT_EVENT, addLight);
    };
  }, [edge, density]);

  return (
    <canvas
      ref={ref}
      className={cn("pointer-events-none absolute inset-0 size-full text-[#3E8F99]", className)}
      aria-hidden
    />
  );
}

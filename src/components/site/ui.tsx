import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CrossIcon } from "@/components/patterns/mark";
import { photo, type PhotoName } from "@/content/images";
import type { Stat } from "@/content/types";
import { prefersReducedMotion, useInView } from "@/hooks/use-in-view";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/* ── Text ───────────────────────────────────────────────────── */

/** Shows text with any [PLACEHOLDER] visibly marked, so unknown facts are never mistaken for real. */
export function Fact({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\])/).map((part, i) =>
    part.startsWith("[") ? (
      <span
        key={i}
        className="rounded-[.3em] border border-dashed border-current/45 px-[.3em] text-[.82em] whitespace-nowrap max-sm:whitespace-normal"
      >
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
}

export function Eyebrow({
  children,
  className,
  line = false,
}: {
  children: ReactNode;
  className?: string;
  line?: boolean;
}) {
  return (
    <p className={cn("eyebrow text-goldtext", line && "flex items-center gap-3", className)}>
      {line && <span className="h-px w-10 bg-current opacity-60" aria-hidden />}
      {children}
    </p>
  );
}

interface HeadingProps {
  eyebrow?: string;
  title: ReactNode;
  /** One Allison word that overlaps the heading. Max one per screen. */
  script?: string;
  children?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  script,
  children,
  align = "left",
  as: Tag = "h2",
  className,
}: HeadingProps) {
  return (
    <Reveal className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <Tag className={cn("relative", Tag === "h1" ? "display-1" : "display-2")}>
        {title}
        {script && (
          <span
            className="script text-gold pointer-events-none -mt-[.18em] block pl-[1.2em] text-[1.65em]"
            lang="rw"
          >
            {script}
          </span>
        )}
      </Tag>
      {children && <div className="lead text-muted-foreground mt-5">{children}</div>}
    </Reveal>
  );
}

export function CrossList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <CrossIcon className="text-gold mt-1.5 size-3.5" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── Motion ─────────────────────────────────────────────────── */

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string | undefined;
  delay?: number;
  as?: "div" | "li" | "article";
}) {
  const ref = useInView<HTMLDivElement & HTMLLIElement>();
  return (
    <Tag ref={ref} className={cn("reveal", className)} style={{ "--d": `${delay}ms` }}>
      {children}
    </Tag>
  );
}

export function CountUp({ to, suffix = "" }: { to: number; suffix?: string | undefined }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(to);
  const seen = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen.current || prefersReducedMotion()) {
      setShown(to);
      return;
    }
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      seen.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        setShown(Math.round(to * (1 - (1 - t) ** 4)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return (
    <span ref={ref} className="tabular-nums">
      {shown.toLocaleString("en-AU")}
      {suffix}
    </span>
  );
}

/** A confirmed number counts up; an unconfirmed one keeps its visible placeholder. */
export function StatValue({ stat }: { stat: Stat }) {
  return stat.value === null ? (
    <span className="opacity-70">{stat.placeholder}</span>
  ) : (
    <CountUp to={stat.value} suffix={stat.suffix} />
  );
}

export function StatRow({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={cn("flex flex-wrap gap-x-10 gap-y-6", className)}>
      {stats.map((s) => (
        <div key={s.id} className="flex flex-col-reverse">
          <dt className="text-muted-foreground flex items-center gap-2 text-sm">
            <CrossIcon className="text-gold size-3" /> {s.label}
          </dt>
          <dd className="font-display text-goldtext text-4xl font-medium">
            <StatValue stat={s} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Images ─────────────────────────────────────────────────── */

interface PhotoProps {
  name: PhotoName;
  /** An uploaded picture that replaces the named one. */
  src?: string | undefined;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  eager?: boolean;
  /** Decorative images are hidden from screen readers. */
  decorative?: boolean;
  style?: CSSProperties;
  position?: string;
}

/** A framed, responsive, lazy image. The frame shimmers until the file arrives. */
export function Photo({
  name,
  src,
  className,
  imgClassName,
  sizes = "(min-width: 1024px) 560px, 92vw",
  eager = false,
  decorative = false,
  position,
  style,
}: PhotoProps) {
  const { content } = useStore();
  const p = photo(name, content.media);
  return (
    <div className={cn("bg-band relative overflow-hidden", className)} style={style}>
      <img
        src={src ?? p.src}
        srcSet={src ? undefined : p.srcSet}
        sizes={sizes}
        width={p.width}
        height={p.height}
        alt={decorative ? "" : p.alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", imgClassName)}
        style={position ? { objectPosition: position } : undefined}
      />
    </div>
  );
}

export function ArchImage({ className, ...props }: PhotoProps) {
  return <Photo {...props} className={cn("arch aspect-[3/4]", className)} />;
}

/** Deep Teal → Teal duotone photo that fills its positioned parent. */
export function Duotone({ className, light, ...props }: PhotoProps & { light?: string }) {
  return (
    <Photo
      {...props}
      className={cn("duotone absolute inset-0", className)}
      style={light ? { "--duo-light": light } : {}}
    />
  );
}

export function Skeleton({
  shape = "card",
  className,
}: {
  shape?: "arch" | "pill" | "card" | "circle" | "line";
  className?: string;
}) {
  const shapes = {
    arch: "arch aspect-[3/4]",
    pill: "h-7 w-24 rounded-full",
    card: "rounded-card aspect-[4/3]",
    circle: "aspect-square rounded-full",
    line: "h-4 rounded-full",
  };
  return <div className={cn("skeleton", shapes[shape], className)} aria-hidden />;
}

/* ── Buttons and cards ──────────────────────────────────────── */

const variants = {
  primary: "bg-primary text-primary-foreground hover:bg-teal-700 dark:hover:bg-[#7CC6CF]",
  gold: "bg-gold text-deep hover:bg-gold-soft",
  gradient:
    "bg-linear-100 from-[#F6EB59] via-[#C9A13B] to-[#B5892B] text-deep hover:brightness-105",
  deep: "bg-deep text-ivory hover:bg-teal-700 dark:border dark:border-white/15",
  outline: "border border-current/35 text-foreground hover:border-current hover:bg-tint",
  light: "border border-ivory/45 text-ivory hover:border-ivory hover:bg-ivory/10",
  ivory: "bg-ivory text-deep hover:bg-white",
} as const;

export type BtnVariant = keyof typeof variants;

export function btnClass(variant: BtnVariant = "primary", className?: string) {
  return cn(
    "btn-sweep inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 py-2.5 text-base font-medium transition-colors disabled:opacity-60",
    variants[variant],
    className,
  );
}

/** Query values our pages understand. The target route validates them again. */
interface Search {
  topic?: string;
  fund?: string;
  frequency?: "monthly" | "once";
}

export interface Target extends Pick<LinkProps, "to" | "params" | "hash"> {
  search?: Search;
}

interface BtnProps extends Target {
  children: ReactNode;
  variant?: BtnVariant;
  className?: string;
  arrow?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
}

/** A pill button. With `to` it is a router link, otherwise a real button. */
export function Btn({
  children,
  variant = "primary",
  className,
  arrow = false,
  type = "button",
  onClick,
  disabled,
  to,
  ...target
}: BtnProps) {
  const inner = (
    <>
      {children}
      {arrow && <ArrowRight className="arrow size-4.5" aria-hidden />}
    </>
  );
  if (to) {
    return (
      <Link to={to} {...target} className={btnClass(variant, className)}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={btnClass(variant, className)}
    >
      {inner}
    </button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-card bg-card text-card-foreground border-border/70 shadow-card border",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Hover: lift 6px, photo zoom, gold hairline. Put `group` on the same element. */
export const cardHover =
  "group transition duration-500 hover:-translate-y-1.5 hover:shadow-lift hover:ring-1 hover:ring-gold";
export const photoZoom = "transition-transform duration-700 group-hover:scale-[1.04]";

export const fieldClass =
  "w-full rounded-2xl border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-gold";

export function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string | undefined;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[.9375rem] font-medium">{label}</span>
      {children}
      {error && (
        <span role="alert" className="text-destructive mt-1 block text-sm font-medium">
          {error}
        </span>
      )}
    </label>
  );
}

/** Filter or jump chips. */
export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-11 rounded-full border px-4.5 text-[.9375rem] font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground border-transparent"
          : "border-border bg-card hover:border-primary",
      )}
    >
      {children}
    </button>
  );
}

/** Live "lights so far" counter, announced politely when it grows. */
export function LightsCounter({ className }: { className?: string }) {
  const { content } = useStore();
  return (
    <p className={cn("inline-flex items-center gap-3", className)} aria-live="polite">
      <CrossIcon className="text-gold size-[.8em]" />
      <span>
        <CountUp to={content.lights.count} /> lights so far
      </span>
    </p>
  );
}

/** A field people never see and bots fill in. A filled one makes the server drop the form. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

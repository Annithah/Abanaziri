import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { ARC_PATH, CROSS_PATH, MAN_PATH, SWOOSH_PATH } from "@/components/patterns/brand-paths";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { Footer } from "./footer";
import { Header } from "./header";

/** First visit only: the logo builds itself in 1.5s. Any click or key skips it. */
export function Loader() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("first-visit")) return;
    const skip = () => html.classList.remove("first-visit");
    const timer = setTimeout(skip, 1500);
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);
  return (
    <div
      className="site-loader bg-deep text-gold fixed inset-0 z-[100] place-items-center"
      aria-hidden
    >
      <svg viewBox="300 505 1050 505" className="w-[min(78vw,34rem)]" fill="currentColor">
        <path d={MAN_PATH} className="loader-man" />
        <path d={ARC_PATH} className="loader-arc" style={{ transformBox: "fill-box" }} />
        <path d={SWOOSH_PATH} className="loader-swoosh" style={{ transformBox: "fill-box" }} />
        <image
          href="/brand/logos/abanaziri-logo-gold.svg"
          x="300"
          y="505"
          width="1050"
          height="505"
          className="loader-word"
        />
      </svg>
    </div>
  );
}

/** One teal swoosh sweeps across on navigation. It never blocks the new page. */
export function RouteWipe() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const first = useRef(path);
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || first.current === path) return;
    first.current = path;
    el.style.animation = "none";
    void el.getBoundingClientRect();
    el.style.animation = "wipe .45s cubic-bezier(.5,0,.3,1)";
  }, [path]);
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="route-wipe text-teal pointer-events-none fixed inset-0 z-[90] size-full -translate-x-[130%]"
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 0H70Q125 50 70 100H0Q50 50 0 0Z" />
    </svg>
  );
}

/** A thin arc on the right edge that completes into a cross at the end of the page. */
export function ScrollProgress() {
  const arc = useRef<SVGPathElement>(null);
  const cross = useRef<SVGPathElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (arc.current) arc.current.style.strokeDashoffset = String(1 - p);
      if (cross.current) cross.current.style.opacity = p > 0.985 ? "1" : "0.25";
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
  return (
    <svg
      viewBox="0 0 26 240"
      className="pointer-events-none fixed top-1/2 right-2.5 z-40 hidden h-60 -translate-y-1/2 lg:block"
      aria-hidden
    >
      <path
        d="M4 236C18 190 18 90 14 28"
        fill="none"
        stroke="#C9A13B"
        strokeWidth="2"
        opacity=".2"
      />
      <path
        ref={arc}
        d="M4 236C18 190 18 90 14 28"
        pathLength={1}
        strokeDasharray="1"
        style={{ strokeDashoffset: 1 }}
        fill="none"
        stroke="#C9A13B"
        strokeWidth="2.5"
      />
      <path
        ref={cross}
        d={CROSS_PATH}
        transform="translate(14 14)"
        fill="#C9A13B"
        opacity=".25"
        className="transition-opacity"
      />
    </svg>
  );
}

/** Big screens: content stays within 1200 and patterns hold the side rails. */
function SideRails() {
  const rail = "absolute inset-y-0 hidden w-[calc((100%-1400px)/2)] overflow-hidden 3xl:block";
  return (
    <div className="text-link pointer-events-none absolute inset-0 -z-10" aria-hidden>
      <div className={`${rail} left-0 mask-r-from-40%`}>
        <CrossGrid />
      </div>
      <div className={`${rail} right-0 mask-l-from-40%`}>
        <CrossGrid />
      </div>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate">
      <Header />
      <ScrollProgress />
      <main id="main" className="relative">
        <SideRails />
        {children}
      </main>
      <Footer />
    </div>
  );
}

import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  ChartPie,
  Ellipsis,
  ExternalLink,
  HandCoins,
  HandHeart,
  LogOut,
  Moon,
  Sun,
  Users,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { SwooshIcon } from "@/components/patterns/mark";
import { useStore } from "@/lib/store";
import { adminScreens } from "./nav";

const item =
  "relative flex min-h-11 items-center gap-3 rounded-full px-3 text-[.9375rem] text-ivory/85 transition-colors hover:bg-white/10 data-[status=active]:bg-teal data-[status=active]:text-white md:max-xl:justify-center md:max-xl:px-0";
const tab =
  "flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-ivory/75 data-[status=active]:text-gold-soft";

export function AdminShell({ onLogout }: { onLogout: () => void }) {
  const { theme, toggleTheme } = useStore();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const more = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (more.current) more.current.open = false;
    panel.current?.scrollTo(0, 0);
  }, [path]);

  const underline = (
    <SwooshIcon className="text-gold absolute right-4 bottom-1 h-1.5 w-8 opacity-0 in-data-[status=active]:opacity-100 md:max-xl:hidden" />
  );

  return (
    <div className="flex min-h-svh bg-linear-to-b from-[#0e2f34] to-[#1f5c65] md:h-svh md:p-3">
      <aside className="text-ivory hidden w-20 shrink-0 flex-col pr-3 md:flex xl:w-64">
        <Link
          to="/admin"
          className="flex items-center gap-3 px-3 pt-3 pb-5 md:max-xl:justify-center"
        >
          <img
            src="/brand/logos/abanaziri-mark-gold.svg"
            alt=""
            width={200}
            height={300}
            className="h-11 w-auto"
          />
          <span className="font-display text-lg md:max-xl:sr-only">Abanaziri Admin</span>
        </Link>
        <nav aria-label="Admin" className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
          <Link to="/admin" activeOptions={{ exact: true, includeSearch: false }} className={item}>
            <ChartPie className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
            <span className="md:max-xl:sr-only">Overview</span>
            {underline}
          </Link>
          {adminScreens.map((s) => (
            <Link
              key={s.key}
              to="/admin/$screen"
              params={{ screen: s.key }}
              className={item}
              title={s.label}
            >
              <s.Icon className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
              <span className="md:max-xl:sr-only">{s.label}</span>
              {underline}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex items-center gap-3 border-t border-white/15 px-2 pt-4 pb-1 md:max-xl:flex-col">
          <span className="bg-gold text-deep grid size-10 shrink-0 place-items-center rounded-full font-semibold">
            D
          </span>
          <span className="min-w-0 flex-1 text-sm leading-5 md:max-xl:hidden">
            <span className="block font-semibold">Demo editor</span>
            <span className="text-ivory/75">Full access</span>
          </span>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            className="grid size-11 place-items-center rounded-full hover:bg-white/10"
          >
            <LogOut className="size-5" aria-hidden />
          </button>
        </div>
      </aside>

      <main
        ref={panel}
        id="main"
        className="bg-background min-w-0 flex-1 overflow-y-auto px-4 pt-4 pb-28 md:rounded-[1.75rem] md:p-6 lg:p-8"
      >
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="bg-band rounded-full px-4 py-1.5">
              Demo data, saved in this browser only
            </p>
            <span className="flex items-center">
              <Link
                to="/"
                className="text-link inline-flex min-h-11 items-center gap-2 px-3 font-medium"
              >
                <span className="max-sm:sr-only">View site</span>{" "}
                <ExternalLink className="size-4" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                className="hover:bg-muted grid size-11 place-items-center rounded-full"
              >
                <Sun className="hidden size-5 dark:block" aria-hidden />
                <Moon className="size-5 dark:hidden" aria-hidden />
              </button>
            </span>
          </div>
          <Outlet />
        </div>
      </main>

      <nav
        aria-label="Admin quick links"
        className="bg-deep fixed inset-x-0 bottom-0 z-40 flex pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <Link to="/admin" activeOptions={{ exact: true, includeSearch: false }} className={tab}>
          <ChartPie className="size-5.5" aria-hidden /> Overview
        </Link>
        <Link to="/admin/$screen" params={{ screen: "prayers" }} className={tab}>
          <HandHeart className="size-5.5" aria-hidden /> Prayers
        </Link>
        <Link to="/admin/$screen" params={{ screen: "giving" }} className={tab}>
          <HandCoins className="size-5.5" aria-hidden /> Giving
        </Link>
        <Link to="/admin/$screen" params={{ screen: "members" }} className={tab}>
          <Users className="size-5.5" aria-hidden /> Members
        </Link>
        <details ref={more} className="flex-1">
          <summary className={`${tab} list-none`}>
            <Ellipsis className="size-5.5" aria-hidden /> More
          </summary>
          <div className="bg-deep text-ivory fixed inset-x-0 bottom-15 max-h-[72svh] overflow-y-auto rounded-t-[1.75rem] p-4">
            <ul className="grid grid-cols-2 gap-1">
              {adminScreens.map((s) => (
                <li key={s.key}>
                  <Link to="/admin/$screen" params={{ screen: s.key }} className={item}>
                    <s.Icon className="size-5 shrink-0" strokeWidth={1.6} aria-hidden /> {s.label}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={onLogout} className={`${item} w-full`}>
                  <LogOut className="size-5" aria-hidden /> Log out
                </button>
              </li>
            </ul>
          </div>
        </details>
      </nav>
    </div>
  );
}

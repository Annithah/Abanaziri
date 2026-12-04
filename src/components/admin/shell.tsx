import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  ChartPie,
  Ellipsis,
  ExternalLink,
  HandCoins,
  HandHeart,
  LogOut,
  Moon,
  Plus,
  Sun,
  Users,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { btnClass, Photo } from "@/components/site/ui";
import { useStore } from "@/lib/store";
import { adminScreens, quickCreate } from "./nav";

const item =
  "group flex min-h-11 items-center gap-3 rounded-full px-1.5 text-[.9375rem] text-ivory transition-colors hover:bg-white/10 data-[status=active]:bg-teal data-[status=active]:font-medium data-[status=active]:text-white md:max-xl:justify-center md:max-xl:px-0";
const pill =
  "grid size-8 shrink-0 place-items-center rounded-full bg-white/10 group-data-[status=active]:bg-white group-data-[status=active]:text-deep";
const tab =
  "flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-ivory/75 data-[status=active]:text-gold-soft";

export function AdminShell({ onLogout }: { onLogout: () => void }) {
  const { theme, toggleTheme } = useStore();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const more = useRef<HTMLDetailsElement>(null);
  const create = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLElement>(null);
  const title = adminScreens.find((s) => path === `/admin/${s.key}`)?.label ?? "Dashboard";
  useEffect(() => {
    if (more.current) more.current.open = false;
    if (create.current) create.current.open = false;
    panel.current?.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="bg-muted md:h-svh md:p-4 xl:p-6">
      <div className="mx-auto flex min-h-svh max-w-[1800px] bg-linear-to-b from-[#0e2f34] from-10% via-[#1f5c65] via-80% to-[#2c7a85] md:h-full md:min-h-0 md:rounded-[2.5rem] md:p-3">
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
            <Link
              to="/admin"
              activeOptions={{ exact: true, includeSearch: false }}
              className={item}
            >
              <span className={pill}>
                <ChartPie className="size-4.5" strokeWidth={1.7} aria-hidden />
              </span>
              <span className="md:max-xl:sr-only">Overview</span>
            </Link>
            {adminScreens.map((s) => (
              <Link
                key={s.key}
                to="/admin/$screen"
                params={{ screen: s.key }}
                className={item}
                title={s.label}
              >
                <span className={pill}>
                  <s.Icon className="size-4.5" strokeWidth={1.7} aria-hidden />
                </span>
                <span className="md:max-xl:sr-only">{s.label}</span>
              </Link>
            ))}
          </nav>
          <div className="bg-deep/55 mt-3 flex items-center gap-3 rounded-[1.5rem] p-2 md:max-xl:flex-col">
            <Photo
              name="smiling-volunteer"
              decorative
              position="50% 18%"
              sizes="44px"
              className="size-11 shrink-0 rounded-full"
              imgClassName="scale-150"
            />
            <span className="min-w-0 flex-1 text-sm leading-5 md:max-xl:hidden">
              <span className="block font-semibold">Demo editor</span>
              <span className="text-[.8125rem]">Legal Representative</span>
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
          className="bg-background min-w-0 flex-1 overflow-y-auto px-4 pt-4 pb-28 md:rounded-[1.75rem] md:p-6 lg:px-7"
        >
          <div className="mx-auto max-w-[1500px]">
            <header className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div>
                <h1 className="display-2">{title}</h1>
                <p className="text-muted-foreground text-sm">
                  Demo data, saved in this browser only
                </p>
              </div>
              <span className="flex items-center gap-1">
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
                <details ref={create} className="relative ml-1">
                  <summary className={btnClass("deep", "min-h-11 list-none px-5")}>
                    <Plus className="size-4.5" aria-hidden /> Quick create
                  </summary>
                  <ul className="bg-card shadow-lift absolute right-0 z-20 mt-2 w-52 rounded-2xl p-2">
                    {quickCreate.map((q) => (
                      <li key={q.to}>
                        <Link
                          to="/admin/$screen"
                          params={{ screen: q.to }}
                          className="hover:bg-muted block rounded-xl px-4 py-3"
                        >
                          {q.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </span>
            </header>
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
                      <span className={pill}>
                        <s.Icon className="size-4.5" strokeWidth={1.7} aria-hidden />
                      </span>
                      {s.label}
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
    </div>
  );
}

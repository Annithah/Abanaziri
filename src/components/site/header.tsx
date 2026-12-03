import * as Dialog from "@radix-ui/react-dialog";
import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, Church, HeartHandshake, House, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { SwooshIcon } from "@/components/patterns/mark";
import { Rosette } from "@/components/patterns/rosette";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { navLinks } from "./nav-links";

type Look = "over-photo" | "plain" | "pill" | "centered";

function lookFor(path: string): Look {
  if (path === "/give") return "centered";
  if (path.startsWith("/events")) return "pill";
  if (["/", "/about", "/ministries", "/contact", "/prayer-wall"].includes(path))
    return "over-photo";
  if (path.startsWith("/programmes/")) return "over-photo";
  return "plain";
}

function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useStore();
  return (
    <div
      role="group"
      aria-label="Language"
      className={cn("flex items-center text-sm font-semibold", className)}
    >
      {(["rw", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          aria-label={l === "rw" ? "Kinyarwanda" : "English"}
          onClick={() => setLang(l)}
          className={cn(
            "grid h-11 min-w-8 place-items-center uppercase transition-opacity",
            lang === l ? "underline decoration-2 underline-offset-4" : "opacity-65",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useStore();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="grid size-11 place-items-center rounded-full transition-colors hover:bg-current/10"
    >
      <Sun className="hidden size-5 dark:block" aria-hidden />
      <Moon className="size-5 dark:hidden" aria-hidden />
    </button>
  );
}

function FullMenu({ children }: { children: React.ReactNode }) {
  const { t } = useStore();
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [path]);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="bg-deep text-ivory fixed inset-0 z-[70] overflow-y-auto data-[state=open]:animate-in data-[state=open]:fade-in"
        >
          <Rosette className="text-gold pointer-events-none fixed -right-32 -bottom-24 w-[30rem] opacity-25" />
          <div className="relative flex min-h-full flex-col px-6 pt-4 pb-10">
            <div className="flex items-center justify-between">
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <Logo tone="gold" className="w-28" />
              <Dialog.Close
                className="grid size-12 place-items-center rounded-full hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="size-6" aria-hidden />
              </Dialog.Close>
            </div>
            <nav aria-label="All pages" className="my-auto py-8">
              <ul className="grid gap-1 md:grid-cols-2 md:gap-x-12">
                {navLinks.map((l, i) => (
                  <li key={l.to} className="animate-rise" style={{ "--d": `${i * 45}ms` }}>
                    <Link
                      to={l.to}
                      activeOptions={{ exact: l.to === "/" }}
                      className="font-display data-[status=active]:text-gold block py-2 text-[1.9rem] leading-tight md:text-4xl"
                    >
                      {t(l.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <LangToggle />
                <ThemeToggle />
              </div>
              <Link
                to="/give"
                className="bg-gold text-deep grid h-12 place-items-center rounded-full px-7 font-medium"
              >
                {t("Give")}
              </Link>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function NavItem({ link }: { link: (typeof navLinks)[number] }) {
  const { t, lang } = useStore();
  return (
    <Link
      to={link.to}
      activeOptions={{ exact: link.to === "/" }}
      className={cn(
        "group/nav relative py-3 whitespace-nowrap transition-opacity hover:opacity-100 data-[status=active]:opacity-100",
        lang === "rw" ? "text-[.875rem]" : "text-[.9375rem]",
        "opacity-85",
      )}
    >
      {t(link.label)}
      <SwooshIcon className="text-gold absolute inset-x-0 bottom-1 mx-auto h-1.5 w-full max-w-9 scale-x-0 transition-transform duration-300 group-hover/nav:scale-x-75 group-data-[status=active]/nav:scale-x-100" />
    </Link>
  );
}

export function Header() {
  const { t } = useStore();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const look = lookFor(path);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  const pill = scrolled || look === "pill";
  const onPhoto = look === "over-photo" && !pill;
  const centered = look === "centered" && !scrolled;
  const half = navLinks.length / 2;

  const logo = (
    <Link to="/" aria-label="Abanaziri Ministry, home" className="shrink-0">
      <Logo
        tone={onPhoto ? "gold" : "auto"}
        className={cn("transition-[width] duration-300", centered ? "w-32" : "w-[6.5rem]")}
      />
    </Link>
  );

  return (
    <>
      <a
        href="#main"
        className="bg-gold text-deep fixed top-3 left-3 z-[80] -translate-y-24 rounded-full px-5 py-3 font-medium focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[padding] duration-300",
          pill
            ? "px-3 pt-3 md:pt-4"
            : look === "over-photo" && path === "/"
              ? "pt-3 md:pt-6"
              : "pt-2",
          centered && "bg-card border-border border-b pt-0",
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-[1264px] items-center justify-between gap-5 transition-all duration-300",
            pill
              ? "border-border/70 bg-background/80 text-foreground shadow-card h-16 rounded-full border pr-2 pl-5 backdrop-blur-xl"
              : "h-16 px-5 md:px-8",
            look === "pill" && !scrolled && "bg-card",
            onPhoto && "text-ivory",
            centered && "h-[5.25rem]",
          )}
        >
          {!centered && logo}
          <nav
            aria-label="Main"
            className={cn(
              "nav:flex hidden items-center gap-[clamp(.9rem,1.5vw,1.6rem)]",
              centered && "flex-1 justify-start",
            )}
          >
            {(centered ? navLinks.slice(0, half) : navLinks).map((l) => (
              <NavItem key={l.to} link={l} />
            ))}
          </nav>
          {centered && logo}
          <div className={cn("flex items-center gap-1 md:gap-2", centered && "flex-1 justify-end")}>
            {centered && (
              <nav aria-label="More pages" className="nav:flex mr-2 hidden items-center gap-5">
                {navLinks.slice(half).map((l) => (
                  <NavItem key={l.to} link={l} />
                ))}
              </nav>
            )}
            <LangToggle />
            <ThemeToggle />
            {!centered && (
              <Link
                to="/give"
                className={cn(
                  "btn-sweep text-deep hidden h-12 items-center rounded-full px-6 font-medium md:inline-flex",
                  look === "pill"
                    ? "bg-linear-100 from-[#F6EB59] via-[#C9A13B] to-[#B5892B]"
                    : "bg-gold hover:bg-gold-soft",
                )}
              >
                {t("Give")}
              </Link>
            )}
            <FullMenu>
              <button
                type="button"
                aria-label="Open menu"
                className="nav:hidden hidden size-11 place-items-center rounded-full hover:bg-current/10 md:grid"
              >
                <Menu className="size-6" aria-hidden />
              </button>
            </FullMenu>
          </div>
        </div>
      </header>
      <TabBar />
    </>
  );
}

const tabClass =
  "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted-foreground data-[status=active]:text-link";

/** Phone: thumb-first bottom bar with the raised gold Give. */
function TabBar() {
  const { t } = useStore();
  return (
    <nav
      aria-label="Quick links"
      className="border-border bg-card/95 fixed inset-x-0 bottom-0 z-50 flex border-t px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <Link to="/" activeOptions={{ exact: true }} className={tabClass}>
        <House className="size-5.5" aria-hidden /> {t("Home")}
      </Link>
      <Link to="/ministries" className={tabClass}>
        <Church className="size-5.5" aria-hidden /> {t("Ministries")}
      </Link>
      <Link to="/give" className="relative flex flex-1 flex-col items-center text-xs font-semibold">
        <span className="bg-gold text-deep border-card absolute -top-5 grid size-14 place-items-center rounded-full border-4">
          <HeartHandshake className="size-6" aria-hidden />
        </span>
        <span className="mt-auto pb-1.5">{t("Give")}</span>
      </Link>
      <Link to="/events" className={tabClass}>
        <CalendarDays className="size-5.5" aria-hidden /> {t("Events")}
      </Link>
      <FullMenu>
        <button type="button" className={tabClass}>
          <Menu className="size-5.5" aria-hidden /> {t("Menu")}
        </button>
      </FullMenu>
    </nav>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowRight, Facebook, Instagram, LockKeyhole, MessageCircle, Youtube } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { subscribeFn } from "@/server-fns/public";
import { Logo } from "./logo";
import { Notched, type Point } from "./notched";
import { Btn, Fact, Honeypot } from "./ui";

/** The raised, stepped top edge: flat on the left, climbing to a plateau on the right. */
const topEdge = (w: number, h: number): Point[] => {
  const s = w < 700 ? 22 : 40;
  const c = s * 1.35;
  return [
    [0, s * 1.4, 0],
    [c * 0.7, s * 2, 18],
    [w * 0.26, s * 2, 18],
    [w * 0.26 + c, s, 18],
    [w * 0.55, s, 18],
    [w * 0.55 + c, 0, 18],
    [w * 0.84, 0, 18],
    [w * 0.84 + c * 2, s * 2, 18],
    [w, s * 2, 0],
    [w, h, 0],
    [0, h, 0],
  ];
};

/** The ivory card: a stepped notch top-right and another bottom-left. */
const cardEdge = (w: number, h: number): Point[] => {
  const phone = w < 700;
  const n = phone ? 30 : 38;
  const a = phone ? w * 0.2 : w * 0.45;
  const b = phone ? 168 : 226;
  return [
    [0, 0, 28],
    [a, 0, 14],
    [a + n, n, 14],
    [w, n, 28],
    [w, h - n * 1.1, 14],
    [w - n * 1.1, h, 14],
    [b + n, h, 14],
    [b, h - n, 14],
    [0, h - n, 28],
  ];
};

const columns = [
  {
    title: "Explore",
    links: [
      { to: "/about", label: "About" },
      { to: "/ministries", label: "Ministries" },
      { to: "/programmes", label: "Programmes" },
      { to: "/events", label: "Events" },
      { to: "/gallery", label: "Gallery" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { to: "/contact", label: "Become a member" },
      { to: "/ministries", label: "Find your place" },
      { to: "/give", label: "Give" },
      { to: "/prayer-wall", label: "Prayer Wall" },
    ],
  },
] as const;

export function NewsletterForm({
  placeholder = "email",
  className,
  inputClass,
}: {
  placeholder?: string;
  className?: string;
  inputClass: string;
}) {
  const { lang } = useStore();
  const [email, setEmail] = useState("");
  const [honey, setHoney] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await subscribeFn({ data: { email, lang, website: honey } });
      setEmail("");
      toast.success("Almost there: check your inbox and confirm. Murakoze!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please check the address.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={(e) => void submit(e)} aria-busy={busy} className={cn("relative", className)}>
      <Honeypot value={honey} onChange={setHoney} />
      <label className="relative block">
        <span className="sr-only">Email for the newsletter</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="text-deep bg-gold hover:bg-gold-soft absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full transition-colors"
        >
          <ArrowRight className="size-5" aria-hidden />
        </button>
      </label>
    </form>
  );
}

const socials = [
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "whatsapp", label: "WhatsApp", Icon: MessageCircle },
] as const;

export function Socials({ className }: { className?: string }) {
  const { content } = useStore();
  return (
    <ul className={className}>
      {socials.map(({ key, label, Icon }) => {
        const url = content.site[key];
        return (
          <li key={key}>
            {url ? (
              <a
                href={url}
                aria-label={label}
                className="grid size-11 place-items-center rounded-full hover:bg-current/10"
              >
                <Icon className="size-5.5" aria-hidden />
              </a>
            ) : (
              <span
                title={`${label} link to confirm`}
                className="grid size-11 place-items-center opacity-55"
              >
                <Icon className="size-5.5" aria-hidden />
                <span className="sr-only">{label} link to confirm</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Footer() {
  const { content, t } = useStore();
  return (
    <footer className="relative z-10 -mt-11 md:-mt-20">
      <Notched shape={topEdge} className="bg-deep text-ivory overflow-hidden">
        <CrossGrid />
        <div className="wrap relative pt-24 pb-24 md:pt-36 md:pb-8">
          <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
            <div className="col-span-2 lg:col-span-1">
              <img
                src="/brand/logos/abanaziri-mark-gold.svg"
                width={200}
                height={300}
                alt=""
                className="h-16 w-auto"
              />
              <p className="font-display mt-4 text-2xl leading-snug">
                Set apart.
                <br />
                Sent out.
              </p>
            </div>
            {columns.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h2 className="eyebrow text-gold mb-3">{t(c.title)}</h2>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="decoration-gold inline-block py-1.5 underline-offset-4 hover:underline"
                      >
                        {t(l.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="col-span-2 lg:col-span-1">
              <h2 className="eyebrow text-gold mb-3">{t("Visit")}</h2>
              <address className="text-ivory/85 grid gap-2 not-italic">
                <span>
                  <Fact>{content.site.address}</Fact>
                </span>
                <span>
                  <Fact>{content.site.gatheringTimes}</Fact>
                </span>
                <span>
                  <Fact>{content.site.email}</Fact>
                </span>
              </address>
            </div>
          </div>

          <div className="relative mt-14">
            <p className="text-ivory/90 absolute top-0 right-1 flex h-[26px] items-center text-xs whitespace-nowrap md:h-8 md:text-sm">
              Yarrabilba · Brisbane · Queensland
            </p>
            <Notched shape={cardEdge} className="bg-ivory text-deep">
              <div className="grid gap-8 px-6 pt-14 pb-16 md:px-10 md:pt-12 md:pb-20 lg:grid-cols-[1.6fr_1fr]">
                <Logo tone="teal" className="-ml-2 w-full max-w-[34rem]" />
                <div className="lg:pt-14 lg:text-right">
                  <Btn to="/give" variant="gold" arrow className="min-w-44">
                    {t("Give hope")}
                  </Btn>
                </div>
                <div className="max-w-md">
                  <h2 className="display-3 mb-3">Newsletter · Amakuru</h2>
                  <NewsletterForm inputClass="bg-deep text-ivory placeholder:text-ivory/70 h-15 w-full rounded-full pr-16 pl-6 text-lg" />
                </div>
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between lg:justify-end lg:gap-8">
                  <p className="text-deep/80 max-w-56 text-sm leading-5">
                    News, events and testimonies from our family to yours.
                  </p>
                  <Socials className="flex" />
                </div>
              </div>
            </Notched>
            <p className="text-ivory/90 absolute bottom-0 left-1 flex h-[26px] items-center text-xs whitespace-nowrap md:h-8 md:text-sm">
              No spam. Only good news.
            </p>
          </div>

          <div className="text-ivory/75 mt-8 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
            <span className="mr-auto">© {new Date().getFullYear()} Abanaziri Ministry</span>
            <Link to="/legal" hash="privacy" className="py-2 hover:underline">
              Privacy
            </Link>
            <Link to="/legal" hash="terms" className="py-2 hover:underline">
              Terms
            </Link>
            <Link to="/legal" hash="credits" className="py-2 hover:underline">
              Photo credits
            </Link>
            <Link to="/showcase" className="py-2 hover:underline">
              Showcase
            </Link>
            <Link
              to="/admin"
              className="border-gold/60 text-gold-soft hover:bg-gold hover:text-deep inline-flex min-h-11 items-center gap-2 rounded-full border px-4.5 font-medium transition-colors"
            >
              <LockKeyhole className="size-4" aria-hidden /> Admin
            </Link>
          </div>
        </div>
      </Notched>
    </footer>
  );
}

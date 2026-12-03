import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { CrossIcon, SwooshIcon } from "@/components/patterns/mark";
import { ContactForm } from "@/components/site/contact-form";
import { Socials } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { Btn, Eyebrow, Fact, Photo } from "@/components/site/ui";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface ContactSearch {
  topic?: string;
}

export const Route = createFileRoute("/contact")({
  validateSearch: (s: Record<string, unknown>): ContactSearch =>
    typeof s["topic"] === "string" ? { topic: s["topic"].slice(0, 80) } : {},
  head: () =>
    pageHead(
      "Contact",
      "Visit, write or call. Ask for prayer, become a member, volunteer or partner with Abanaziri Ministry.",
    ),
  component: Contact,
});

function Contact() {
  const { topic } = Route.useSearch();
  const { content, t } = useStore();
  const { site } = content;
  const cards = [
    { Icon: MapPin, title: "Head office", text: site.address },
    { Icon: Mail, title: "Email", text: site.email },
    { Icon: Phone, title: "Phone & WhatsApp", text: site.phone },
    { Icon: Clock, title: "Gathering times", text: site.gatheringTimes },
  ];

  return (
    <>
      <PageHero photo="friends-smiling" edge="curved" position="50% 70%">
        <div className="wrap flex min-h-[27rem] flex-col items-center justify-center pt-20 pb-10 text-center lg:min-h-[36rem]">
          <Eyebrow line className="text-gold-soft">
            {t("Contact us")}
          </Eyebrow>
          <h1 className="font-display mt-4 text-[clamp(2.5rem,1.6rem+3.8vw,4.5rem)] leading-[1.08] font-medium tracking-tight">
            {t("Let's talk.")}
            <br />
            {t("We'd love to hear from you.")}
          </h1>
        </div>
      </PageHero>

      <section className="section-y relative">
        <CrossIcon className="text-gold absolute top-16 left-[12%] size-5 rotate-12 max-md:hidden" />
        <SwooshIcon className="text-teal absolute top-24 right-[12%] h-5 w-16 -rotate-12 max-md:hidden" />
        <div className="wrap">
          <div className="text-center">
            <Eyebrow line className="justify-center">
              {t("Contact information")}
            </Eyebrow>
            <h2 className="display-2 mx-auto mt-3 max-w-lg">
              {t("Four ways to reach the family")}
            </h2>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c, i) => (
              <li
                key={c.title}
                className={cn(
                  "rounded-card flex min-h-48 flex-col items-center justify-center p-6 text-center transition-colors duration-300",
                  i === 1
                    ? "bg-teal text-white"
                    : "bg-card border-border/70 hover:bg-teal group border hover:text-white",
                )}
              >
                <c.Icon
                  className={cn(
                    "size-8",
                    i === 1 ? "text-white" : "text-goldtext group-hover:text-white",
                  )}
                  strokeWidth={1.4}
                  aria-hidden
                />
                <h3 className="mt-4 text-lg font-semibold">{t(c.title)}</h3>
                <p className="mt-1.5">
                  <Fact>{c.text}</Fact>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-tint relative isolate overflow-hidden">
        <div className="text-link absolute inset-0 -z-10">
          <CrossGrid className="opacity-70" />
        </div>
        <div className="grid md:grid-cols-[.8fr_1fr] lg:grid-cols-[1fr_1.1fr]">
          <Photo
            name="smiling-volunteer"
            className="min-h-80"
            position="50% 20%"
            sizes="(min-width: 768px) 48vw, 100vw"
          />
          <div className="max-w-[43rem] px-5 py-14 md:px-8 lg:px-14 lg:py-20">
            <Eyebrow line>{t("Reach out and connect")}</Eyebrow>
            <h2 className="display-2 mt-3 max-w-md">
              {t("Write to us, and a real person will answer")}
            </h2>
            <p className="text-muted-foreground mt-3 max-w-md">
              In English or Kinyarwanda, whichever comes more easily.
            </p>
            <div className="bg-card rounded-card shadow-card mt-8 p-5 sm:p-8">
              <ContactForm key={topic ?? ""} topic={topic} />
            </div>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="display-2">{t("Need prayer?")}</h2>
            <p className="lead text-muted-foreground mt-2 max-w-xl">
              Our prayer team would be honoured to pray with you. You can keep it private.
            </p>
          </div>
          <Btn to="/prayer-wall" variant="gold" arrow>
            {t("Send a prayer request")}
          </Btn>
        </div>
      </section>

      <section className="relative h-[34rem] overflow-hidden lg:h-[38rem]" aria-label="Map">
        <iframe
          title="Map of Yarrabilba, Queensland"
          src="https://www.openstreetmap.org/export/embed.html?bbox=153.04%2C-27.85%2C153.18%2C-27.77&layer=mapnik"
          loading="lazy"
          tabIndex={-1}
          className="pointer-events-none absolute -inset-x-2 -top-2 h-[calc(100%+3rem)] w-[calc(100%+1rem)] [filter:grayscale(1)_sepia(.45)_hue-rotate(138deg)_saturate(.95)_brightness(.97)] dark:[filter:invert(.9)_grayscale(1)_sepia(.6)_hue-rotate(138deg)_saturate(1)_brightness(.75)]"
        />
        <div
          className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-full md:top-1/2"
          aria-hidden
        >
          <span className="bg-teal border-gold grid size-14 rotate-45 place-items-center rounded-full rounded-br-none border-[3px]">
            <CrossIcon className="text-gold-soft size-6 -rotate-45" />
          </span>
        </div>
        <div className="bg-card/95 rounded-card shadow-lift absolute bottom-20 left-5 max-w-[21rem] p-6 max-md:right-5 md:left-12 lg:bottom-28">
          <h2 className="display-3">{t("Visit us")}</h2>
          <p className="mt-2">
            <Fact>{site.address}</Fact>
          </p>
          <p className="text-muted-foreground mt-2">
            First time? Expect a warm welcome, worship in two languages and a place for your
            children.
          </p>
          <a
            href="https://www.openstreetmap.org/search?query=Yarrabilba%20Queensland"
            target="_blank"
            rel="noreferrer"
            className="text-link mt-1 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
          >
            {t("Open the map")}
          </a>
          <Socials className="-ml-2.5 flex" />
          <p className="text-muted-foreground text-xs">Map © OpenStreetMap contributors</p>
        </div>
      </section>
    </>
  );
}

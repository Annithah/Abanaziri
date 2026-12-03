import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GiftPanel, type Frequency } from "@/components/give/gift-panel";
import { Rosette } from "@/components/patterns/rosette";
import { Btn, Duotone, Fact, Photo, SectionHeading } from "@/components/site/ui";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cornersFor } from "@/lib/corners";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface GiveSearch {
  frequency?: Frequency;
  fund?: string;
}

export const Route = createFileRoute("/give")({
  validateSearch: (s: Record<string, unknown>): GiveSearch => ({
    ...(s["frequency"] === "once" || s["frequency"] === "monthly"
      ? { frequency: s["frequency"] }
      : {}),
    ...(typeof s["fund"] === "string" ? { fund: s["fund"] } : {}),
  }),
  head: () =>
    pageHead(
      "Give",
      "Support students, young mothers, outreach and care. Your gift goes out to the four corners.",
    ),
  component: Give,
});

const ways = [
  ["Bank transfer", "[ACCOUNT DETAILS TO CONFIRM]"],
  ["In person", "At any gathering, with a receipt if you would like one."],
  ["Give your time", "Mentor, cook, drive, translate or sing."],
  ["A gift in your will", "Talk with the Treasurer. [CONTACT TO CONFIRM]"],
] as const;

const faqs = [
  ["Is my gift tax-deductible?", "[DGR STATUS TO CONFIRM]"],
  [
    "Can I stop a monthly gift?",
    "Online giving is not active yet, so nothing is being charged today. [PROCESS TO CONFIRM]",
  ],
  ["Will I get a receipt?", "[PROCESS TO CONFIRM]"],
  [
    "How do members pay the monthly contribution?",
    "Members give $20 each month. [PAYMENT METHOD TO CONFIRM]",
  ],
] as const;

const barColors = ["bg-teal", "bg-gold", "bg-[#1f5c65]", "bg-[#8fc3ca]"];

function Give() {
  const search = Route.useSearch();
  const { content, t } = useStore();
  const { breakdown, tiers } = content.giving;
  const [amount, setAmount] = useState(tiers[0]?.amount ?? 20);
  const [done, setDone] = useState(false);
  const fill = done ? 4 : cornersFor(amount);
  const corners = Math.max(1, Math.floor(fill));
  const known = breakdown.every((b) => b.percent !== null);

  return (
    <>
      <section className="text-ivory relative isolate mt-16 overflow-hidden md:mt-[5.25rem]">
        <Duotone
          name="mother-child-reading"
          eager
          decorative
          sizes="100vw"
          light="#8fc9d0"
          className="-z-20"
        />
        <div className="from-deep/10 to-deep/60 absolute inset-0 -z-10 bg-linear-to-r" />
        <div className="mx-auto grid max-w-[1264px] md:grid-cols-[minmax(0,1.15fr)_1fr] md:gap-8 md:px-8 md:py-14 lg:grid-cols-[35rem_1fr] lg:gap-16 lg:py-20">
          <GiftPanel
            amount={amount}
            setAmount={setAmount}
            initialFrequency={search.frequency ?? "monthly"}
            initialFund={search.fund}
            done={done}
            setDone={setDone}
          />
          <div className="flex flex-col justify-between gap-8 px-5 py-10 max-md:order-first md:px-0 md:py-4">
            <p className="script text-[clamp(4.2rem,2.6rem+4.8vw,7.75rem)] leading-[.82] text-white [text-shadow:0_2px_24px_rgb(14_47_52/.55)]">
              Give hope,
              <br />
              go further,
              <br />
              reach the world
            </p>
            <div className="flex items-center gap-5 md:max-lg:flex-col md:max-lg:items-start lg:gap-7 lg:self-end">
              <Rosette
                key={done ? "done" : "choose"}
                fill={fill}
                spin={false}
                celebrate={done}
                className="w-28 shrink-0 text-white md:w-36 lg:w-52"
              />
              <p
                className="font-display text-xl leading-7 [text-shadow:0_1px_12px_rgb(14_47_52/.8)] lg:max-w-40 lg:text-2xl"
                aria-live="polite"
              >
                Your gift reaches {corners} {corners === 1 ? "corner" : "corners"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="wrap grid items-center gap-10 md:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading title={t("Why your giving matters")}>
              <p>
                A teenage mother returns to class. A young person finds a way out of drugs. A family
                is carried through a hard season.
              </p>
            </SectionHeading>
            <dl className="mt-9 grid grid-cols-3 gap-4">
              {["students in class", "families supported", "young people mentored"].map((x) => (
                <div
                  key={x}
                  className="border-gold flex flex-col-reverse justify-end border-t pt-3"
                >
                  <dt className="text-muted-foreground leading-5">{x}</dt>
                  <dd className="font-display text-goldtext text-4xl">[00]</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="grid grid-cols-[1.3fr_1fr] gap-4">
            <Photo name="students-reading" className="arch aspect-[3/4]" />
            <Photo name="helping-hands" className="mt-16 rounded-full" sizes="260px" />
          </div>
        </div>
      </section>

      <section className="bg-tint section-y">
        <div className="wrap">
          <div className="grid gap-6 md:grid-cols-2">
            <h2 className="display-2">{t("Where your gift goes")}</h2>
            <p className="lead">
              Our finances are approved by the General Assembly each year and reviewed by elected
              auditors.
            </p>
          </div>
          <div className="mt-10 flex h-16 overflow-hidden rounded-full" aria-hidden>
            {breakdown.map((b, i) => (
              <span
                key={b.label}
                className={barColors[i % barColors.length]}
                style={{ flexGrow: known ? (b.percent ?? 1) : 1 }}
              />
            ))}
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {breakdown.map((b, i) => (
              <li key={b.label} className="flex gap-3">
                <span
                  className={cn(
                    "mt-1.5 size-3.5 shrink-0 rounded-full",
                    barColors[i % barColors.length],
                  )}
                  aria-hidden
                />
                <span>
                  <span className="block font-medium">{b.label}</span>
                  <span className="text-muted-foreground">
                    {b.percent === null ? "[00]%" : `${b.percent}%`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {!known && (
            <p className="text-muted-foreground mt-6">
              <Fact>[PERCENTAGES TO CONFIRM]</Fact> The bar is split evenly until then.
            </p>
          )}
        </div>
      </section>

      <section className="section-y">
        <div className="wrap grid gap-12 md:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="display-2">{t("Other ways to give")}</h2>
            <dl className="mt-7">
              {ways.map(([title, text]) => (
                <div key={title} className="border-border border-t py-5">
                  <dt className="display-3">{t(title)}</dt>
                  <dd className="text-muted-foreground mt-1">
                    <Fact>{text}</Fact>
                  </dd>
                </div>
              ))}
            </dl>
            <Btn to="/contact" search={{ topic: "Volunteer" }} variant="outline" arrow>
              {t("Volunteer")}
            </Btn>
          </div>
          <div>
            <h2 className="display-2">{t("Questions people ask")}</h2>
            <Accordion type="single" collapsible className="mt-7">
              {faqs.map(([q, a]) => (
                <AccordionItem key={q} value={q}>
                  <AccordionTrigger className="min-h-14 text-left text-lg font-medium">
                    {q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-base">
                    <Fact>{a}</Fact>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="pb-32 lg:pb-44">
        <blockquote className="wrap text-center">
          <p className="display-1 mx-auto max-w-4xl">
            “Each one should give what he has decided in his heart, for God loves a cheerful giver.”
          </p>
          <footer className="text-goldtext mt-6 text-lg font-semibold">2 Corinthians 9:7</footer>
        </blockquote>
      </section>
    </>
  );
}

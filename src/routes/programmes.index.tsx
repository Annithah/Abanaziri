import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ImigongoFill } from "@/components/patterns/imigongo-band";
import { ProgrammeAccordion } from "@/components/programmes/accordion";
import { DeepDive } from "@/components/programmes/deep-dives";
import { cardHover, Photo, photoZoom } from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/programmes/")({
  head: () =>
    pageHead(
      "Programmes",
      "Education Project, Teach Them Initiative, Teen Mothers Back to School and the Youth Career Vocational Training School.",
    ),
  component: Programmes,
});

const ways: {
  title: string;
  text: string;
  photo: PhotoName;
  link: Pick<LinkProps, "to" | "search">;
}[] = [
  {
    title: "Volunteer as a mentor",
    text: "One steady person makes the difference.",
    photo: "smiling-volunteer",
    link: { to: "/contact", search: { topic: "Volunteer" } },
  },
  {
    title: "Partner as an organisation",
    text: "Share space, skills or materials.",
    photo: "community-meeting",
    link: { to: "/contact", search: { topic: "Partner with a programme" } },
  },
  {
    title: "Sponsor a student",
    text: "Cover a uniform, a term or a toolkit.",
    photo: "little-graduate",
    link: { to: "/give", search: { fund: "Education Project" } },
  },
];

function Programmes() {
  const { content, t } = useStore();
  return (
    <>
      <section className="bg-muted/60 relative isolate overflow-hidden px-3 pt-24 pb-10 md:px-8 md:pt-28 lg:pb-16">
        <ImigongoFill className="text-link absolute inset-0 -z-10 opacity-[.12]" />
        <div className="bg-card rounded-panel shadow-card mx-auto max-w-[1264px] px-4 py-10 md:px-10 lg:px-14 lg:py-20 3xl:max-w-[1480px]">
          <div className="mb-9 grid gap-4 px-1 md:grid-cols-2 md:gap-12">
            <div>
              <p className="text-goldtext text-xl font-medium">{t("Programmes")}</p>
              <h1 className="display-1">{t("What we offer")}</h1>
            </div>
            <p className="text-muted-foreground max-w-md md:pt-2">
              Practical hope for real lives. Four programmes that help people learn, work and stand
              again, and two ways for you to be part of it.
            </p>
          </div>
          <ProgrammeAccordion />
        </div>
      </section>

      {content.programmes
        .filter((p) => p.published)
        .map((p) => (
          <DeepDive key={p.slug} p={p} />
        ))}

      <section className="pt-16 pb-32 lg:pt-24 lg:pb-44">
        <div className="wrap">
          <h2 className="display-2">{t("Get involved with a programme")}</h2>
          <ul className="mt-9 grid gap-5 md:grid-cols-3">
            {ways.map((w) => (
              <li key={w.title}>
                <Link
                  {...w.link}
                  className={cn(cardHover, "rounded-card bg-card block overflow-hidden")}
                >
                  <Photo
                    name={w.photo}
                    decorative
                    position="50% 12%"
                    className="aspect-[1.5]"
                    imgClassName={photoZoom}
                  />
                  <span className="flex items-end justify-between gap-4 p-6">
                    <span>
                      <span className="display-3 block">{t(w.title)}</span>
                      <span className="text-muted-foreground mt-1 block">{w.text}</span>
                    </span>
                    <ArrowRight className="text-goldtext size-6 shrink-0" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

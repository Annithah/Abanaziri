import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { DeepDive } from "@/components/programmes/deep-dives";
import { Breadcrumb, PageHero } from "@/components/site/page-hero";
import { Btn, cardHover, Photo, photoZoom } from "@/components/site/ui";
import { programmes } from "@/content/programmes";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/programmes/$slug")({
  loader: ({ params }) => {
    // Programmes added in the admin live in the store, so an unknown slug is not an error yet.
    const found = programmes.find((p) => p.slug === params.slug);
    return { title: found?.title, summary: found?.summary };
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Programme",
      loaderData?.summary ?? "A programme of the ministry.",
    ),
  component: ProgrammePage,
});

function ProgrammePage() {
  const { slug } = Route.useParams();
  const { content, ready, t } = useStore();
  const p = content.programmes.find((x) => x.slug === slug && x.published);
  if (!p) {
    if (ready) throw notFound();
    return <div className="min-h-screen" />;
  }
  const others = content.programmes.filter((x) => x.slug !== slug && x.published);

  return (
    <>
      <PageHero photo={p.photo} className="flex min-h-[30rem] items-end lg:min-h-[40rem]">
        <div className="wrap w-full pt-32 pb-12 lg:pb-16">
          <Breadcrumb current={p.title} />
          <h1 className="font-display mt-5 max-w-4xl text-[clamp(2.6rem,1.6rem+4.4vw,5.5rem)] leading-[1.03] font-medium tracking-tight text-balance">
            {t(p.title)}
          </h1>
          <p className="lead mt-5 max-w-xl">{p.summary}</p>
        </div>
      </PageHero>

      <DeepDive p={p} full />

      <section className="pt-16 pb-32 lg:pt-24 lg:pb-44">
        <div className="wrap">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display-2">{t("Other programmes")}</h2>
            <Btn to="/programmes" variant="outline" arrow>
              {t("All programmes")}
            </Btn>
          </div>
          <ul className="grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  to="/programmes/$slug"
                  params={{ slug: o.slug }}
                  className={cn(
                    cardHover,
                    "rounded-card text-ivory relative block h-72 overflow-hidden",
                  )}
                >
                  <Photo
                    name={o.photo}
                    decorative
                    className="absolute inset-0"
                    imgClassName={photoZoom}
                  />
                  <span className="from-deep absolute inset-0 bg-linear-to-t to-transparent to-75%" />
                  <span className="display-3 absolute inset-x-6 bottom-6">{t(o.title)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

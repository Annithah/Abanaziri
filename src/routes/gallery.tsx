import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import choirAsset from "@/assets/choir_worship.jpg.asset.json";
import gatheringAsset from "@/assets/worship_gathering.jpg.asset.json";
import youthAsset from "@/assets/youth_mentoring.jpg.asset.json";
import { FanCarousel } from "@/components/gallery/fan-carousel";
import { GalleryWall } from "@/components/gallery/wall";
import { Constellation } from "@/components/patterns/constellation";
import { AssetPhoto } from "@/components/site/asset-photo";
import { btnClass, Photo } from "@/components/site/ui";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/gallery")({
  head: () =>
    pageHead(
      "Gallery",
      "Moments of worship, outreach, learning and celebration from the Abanaziri Ministry family.",
    ),
  component: Gallery,
});

function Gallery() {
  const { content, t } = useStore();
  const [album, setAlbum] = useState("all");
  const wall = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const openAlbum = (id: string) => {
    setAlbum(id);
    wall.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section className="overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24">
        <div className="wrap mb-12 grid items-start gap-8 md:grid-cols-[1.35fr_1fr] lg:mb-16 lg:gap-16">
          <h1 className="font-display animate-rise relative w-fit pb-10 text-[clamp(2.6rem,1.4rem+4.4vw,4.5rem)] leading-[1.08] font-medium tracking-tight">
            {t("Moments of")}
            <br />
            <span className="pl-[1em]">{t("grace and glory")}</span>
            <span className="script text-gold absolute right-0 -bottom-2 text-[1.35em] leading-none">
              our gallery
            </span>
          </h1>
          <div className="max-w-md md:pt-3">
            <p className="text-muted-foreground">
              Every photo is a testimony: of worship, of service, of lives being restored.
            </p>
            <button
              type="button"
              onClick={() => openAlbum("all")}
              className={btnClass("gold", "mt-6")}
            >
              {t("Explore albums")}
            </button>
          </div>
        </div>
        <div className="wrap">
          <FanCarousel albums={content.albums} onOpen={openAlbum} />
        </div>
      </section>

      <section className="pb-20 lg:pb-28">
        <div className="wrap grid gap-10 md:grid-cols-[1fr_1.75fr]">
          <h2 className="display-2 relative h-fit w-fit pr-8 pb-9">
            {t("About the")}
            <span className="script text-gold absolute right-0 bottom-0 text-[1.8em] leading-none">
              gallery
            </span>
          </h2>
          <p className="text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-[1.5] font-medium">
            These images belong to real people, and we share them with consent and gratitude.{" "}
            <span className="text-muted-foreground">
              We never show a child without their family's permission, and anyone may ask us to take
              a picture down. The photos you see today are placeholders until the ministry's own are
              ready.
            </span>
          </p>
        </div>
      </section>

      <section className="bg-deep text-ivory relative isolate overflow-hidden pt-16 lg:pt-24">
        <div className="absolute inset-y-0 right-0 -z-10 w-1/2 opacity-70">
          <Constellation edge="right" />
        </div>
        <p
          className="script absolute top-[6%] left-[14%] -z-10 text-[clamp(11rem,31vw,30rem)] leading-none whitespace-nowrap text-white/[.07]"
          aria-hidden
        >
          Amashusho
        </p>
        <div className="wrap flex items-start justify-between gap-5">
          <h2 className="display-2 relative h-fit pr-12 pb-9">
            {t("Featured")}
            <span className="script text-gold absolute right-0 bottom-0 text-[1.8em] leading-none">
              moments
            </span>
          </h2>
          <button
            type="button"
            onClick={() => rail.current?.scrollBy({ left: 420, behavior: "smooth" })}
            className={btnClass("light", "max-sm:px-4")}
          >
            <ArrowRight className="size-5" aria-hidden />
            <span className="max-sm:sr-only">{t("Slide to see more")}</span>
          </button>
        </div>
        <div
          ref={rail}
          role="region"
          aria-label="Featured photos, scroll sideways"
          tabIndex={0}
          className="no-scrollbar mt-6 flex items-end gap-5 overflow-x-auto px-5 outline-offset-[-4px] md:px-8 lg:gap-8"
        >
          <AssetPhoto
            asset={choirAsset}
            alt="The choir at worship"
            fallback="choir-robes"
            className="h-72 w-64 shrink-0 rounded-t-[1.75rem] lg:h-96 lg:w-80"
          />
          <Photo
            name="drum-hands"
            className="h-52 w-72 shrink-0 rounded-t-[1.75rem] lg:h-64 lg:w-96"
          />
          <AssetPhoto
            asset={gatheringAsset}
            alt="The congregation gathered for worship"
            fallback="worship-raised-hands"
            className="h-96 w-72 shrink-0 rounded-t-[1.75rem] lg:h-[31rem] lg:w-96"
          />
          <Photo
            name="women-market"
            className="h-64 w-64 shrink-0 rounded-t-[1.75rem] lg:h-80 lg:w-80"
          />
          <AssetPhoto
            asset={youthAsset}
            alt="A youth mentoring session"
            fallback="youth-team"
            className="h-80 w-72 shrink-0 rounded-t-[1.75rem] lg:h-[27rem] lg:w-96"
          />
          <Photo
            name="child-dancing-church"
            className="h-60 w-64 shrink-0 rounded-t-[1.75rem] lg:h-72 lg:w-80"
          />
        </div>
      </section>

      <section ref={wall} className="scroll-mt-16 pt-16 pb-32 lg:pt-24 lg:pb-44">
        <GalleryWall album={album} setAlbum={setAlbum} />
      </section>
    </>
  );
}

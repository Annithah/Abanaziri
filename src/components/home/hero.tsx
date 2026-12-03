import * as Dialog from "@radix-ui/react-dialog";
import { GraduationCap, Hourglass, Pause, Play, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Constellation } from "@/components/patterns/constellation";
import { Rosette } from "@/components/patterns/rosette";
import { Btn, StatValue } from "@/components/site/ui";
import { prefersReducedMotion } from "@/hooks/use-in-view";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const statIcons = [Users, GraduationCap, Hourglass];

export function HomeHero() {
  const { content, t } = useStore();
  const { home } = content;
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState("");
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const count = home.chapters.length;

  // The film is fetched after the page has settled, in the crop that fits the screen. People who
  // prefer reduced motion, or save data, keep the poster.
  useEffect(() => {
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ??
      false;
    if (prefersReducedMotion() || saveData) return;
    const phone = window.matchMedia("(max-width: 767px)");
    const timer = setTimeout(
      () => setSrc(phone.matches ? home.videoPhone : home.videoDesktop),
      600,
    );
    return () => clearTimeout(timer);
  }, [home.videoDesktop, home.videoPhone]);

  const jump = (i: number) => {
    setChapter(i);
    const v = video.current;
    if (v?.duration) v.currentTime = (v.duration / count) * i + 0.4;
  };
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <section className="p-2 md:p-3 3xl:p-5" aria-label="Welcome">
      <div className="rounded-panel bg-deep text-ivory relative isolate flex min-h-[calc(100svh-6rem)] flex-col justify-end overflow-hidden md:min-h-[min(56rem,calc(100svh-1.5rem))] 3xl:min-h-[min(80rem,calc(100svh-2.5rem))]">
        <picture>
          <source media="(max-width: 767px)" srcSet="/media/hero-poster-portrait.jpg" />
          <img
            src={home.poster}
            width={1600}
            height={900}
            alt="Women of the congregation singing with raised hands"
            fetchPriority="high"
            className="absolute inset-0 -z-30 size-full object-cover object-[70%_30%]"
          />
        </picture>
        {src && (
          <video
            ref={video}
            src={src}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration)
                setChapter(Math.min(count - 1, Math.floor((v.currentTime / v.duration) * count)));
            }}
            className={cn(
              "absolute inset-0 -z-20 size-full object-cover object-[70%_30%] transition-opacity duration-1000",
              !playing && chapter === 0 && "opacity-0",
            )}
            aria-hidden
            tabIndex={-1}
          />
        )}
        <div className="from-deep via-deep/55 to-deep/15 absolute inset-0 -z-10 bg-linear-to-t md:bg-linear-to-r md:from-deep/90 md:via-deep/55 md:to-deep/10" />
        <div className="from-deep/70 absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b to-transparent" />
        <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-80 md:w-2/5">
          <Constellation edge="right" />
        </div>
        <Rosette className="text-gold absolute top-1/2 -right-52 -z-10 w-[26rem] -translate-y-1/2 opacity-30 md:-right-72 md:w-[40rem]" />

        <div className="mx-auto w-full max-w-[1264px] px-5 pt-28 pb-6 md:px-8 md:pb-9">
          <p className="glass animate-rise inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[.9375rem]">
            <span className="bg-gold size-2 rounded-full" aria-hidden /> {home.eyebrow}
          </p>
          <h1
            className="animate-rise font-display mt-5 text-[clamp(2.75rem,1.6rem+4.4vw,4.75rem)] leading-[1.04] tracking-tight 3xl:text-[6.5rem]"
            style={{ "--d": "90ms" }}
          >
            {home.titleTop}
            <br />
            <span className="text-gold-gradient">{home.titleGold}</span>
            <br />
            {home.titleEnd}
          </h1>
          <p
            className="lead animate-rise text-ivory/90 mt-5 max-w-[27rem]"
            style={{ "--d": "180ms" }}
          >
            {home.text}
          </p>
          <div
            className="animate-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"
            style={{ "--d": "270ms" }}
          >
            <Btn
              to="/ministries"
              hash="find-your-place"
              variant="deep"
              arrow
              className="min-h-13 border border-white/20 px-7"
            >
              {t("Join us")}
            </Btn>
            <StoryModal src={home.videoDesktop} poster={home.poster} />
          </div>

          <div className="mt-9 flex flex-wrap items-end gap-x-8 gap-y-5 md:mt-11">
            <dl className="glass grid w-full grid-cols-3 divide-x divide-white/20 rounded-[1.75rem] py-4 md:w-auto md:py-5">
              {home.stats.map((s, i) => {
                const Icon = statIcons[i % statIcons.length] ?? Users;
                return (
                  <div key={s.id} className="flex flex-col items-center px-3 text-center md:px-7">
                    <span className="border-gold/60 text-gold-soft mb-2 grid size-10 place-items-center rounded-full border">
                      <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                    </span>
                    <dd className="font-display order-1 text-2xl leading-8 font-medium md:text-[1.75rem]">
                      <StatValue stat={s} />
                    </dd>
                    <dt className="order-2 text-[.8125rem] leading-4.5 text-white/85">
                      {t(s.label)}
                    </dt>
                  </div>
                );
              })}
            </dl>
            <div className="glass mx-auto flex items-center gap-1 rounded-full px-2 md:mx-0">
              {home.chapters.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Film chapter: ${c}`}
                  aria-current={chapter === i}
                  className="grid h-11 min-w-8 place-items-center"
                >
                  <span
                    className={cn(
                      "grid place-items-center overflow-hidden rounded-full text-xs font-semibold transition-all duration-500",
                      chapter === i
                        ? "bg-gold text-deep h-6 w-18"
                        : "size-2 bg-white/75 text-transparent",
                    )}
                  >
                    {chapter === i ? c : ""}
                  </span>
                </button>
              ))}
              {src && (
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={playing ? "Pause background film" : "Play background film"}
                  className="grid size-11 place-items-center rounded-full hover:bg-white/15"
                >
                  {playing ? (
                    <Pause className="size-4" aria-hidden />
                  ) : (
                    <Play className="size-4" aria-hidden />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StoryModal({ src, poster }: { src: string; poster: string }) {
  const { t } = useStore();
  return (
    <Dialog.Root>
      <Dialog.Trigger className="group flex min-h-12 items-center gap-3 font-medium">
        <span className="glass grid size-12 place-items-center rounded-full transition-transform group-hover:scale-110">
          <Play className="ml-0.5 size-5 fill-current" aria-hidden />
        </span>
        {t("Watch our story")}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-deep/90 fixed inset-0 z-[70] backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="text-ivory fixed top-1/2 left-1/2 z-[71] w-[min(94vw,70rem)] -translate-1/2"
        >
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="display-3">Our story</Dialog.Title>
            <Dialog.Close
              aria-label="Close film"
              className="grid size-12 place-items-center rounded-full hover:bg-white/15"
            >
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <video
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            className="rounded-card aspect-video w-full bg-black"
          />
          <p className="text-ivory/80 mt-3 text-sm">
            [PLACEHOLDER FILM] The ministry's own footage will replace this silent preview.
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

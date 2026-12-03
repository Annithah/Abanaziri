import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Fact, Photo } from "@/components/site/ui";
import type { Album } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Position of each card by its distance from the centre: [left %, width %, tilt, top %, height %]. */
const slots: Record<number, [number, number, number, number, number]> = {
  [-2]: [8.4, 14.8, 16, 2, 72],
  [-1]: [26.8, 17.2, 13, 0, 86],
  0: [50, 24.7, 0, 8, 92],
  1: [73.2, 17.2, -13, 0, 86],
  2: [91.6, 14.8, -16, 2, 72],
};
const phone: Record<number, [number, number]> = {
  [-2]: [-70, 50],
  [-1]: [-4, 52],
  0: [50, 66],
  1: [104, 52],
  2: [170, 50],
};

export function FanCarousel({
  albums,
  onOpen,
}: {
  albums: Album[];
  onOpen: (album: string) => void;
}) {
  const { content, t } = useStore();
  const [index, setIndex] = useState(2);
  const startX = useRef(0);
  const n = albums.length;
  const at = ((index % n) + n) % n;
  const current = albums[at];
  const move = (by: number) => setIndex((i) => i + by);
  if (!current) return null;
  const count = content.gallery.filter((g) => g.album === current.id && !g.hidden).length;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Albums"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="text-center" aria-live="polite">
        <h2 className="display-3">{t(current.title)}</h2>
        <p className="text-muted-foreground mt-1.5 text-[.9375rem]">
          <Fact>{current.date}</Fact> · {count} photos
        </p>
      </div>
      <div
        className="relative mt-6 h-[27rem] max-md:-mx-5 touch-pan-y overflow-hidden [perspective:1100px] md:h-[clamp(24rem,42vw,36rem)] md:overflow-visible"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = e.clientX - startX.current;
          if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
        }}
      >
        {albums.map((a, i) => {
          let off = i - at;
          if (off > n / 2) off -= n;
          if (off <= -n / 2) off += n;
          const shown = Math.abs(off) <= 2;
          const side = off < 0 ? -2 : 2;
          const [left, width, tilt, top, height] = slots[off] ?? slots[side]!;
          const [pl, pw] = phone[off] ?? phone[side]!;
          return (
            <button
              key={a.id}
              type="button"
              tabIndex={off === 0 ? 0 : -1}
              aria-hidden={off !== 0}
              aria-label={`Open album: ${a.title}`}
              onClick={() => (off === 0 ? onOpen(a.id) : move(off))}
              className={cn(
                "absolute top-[var(--pt)] left-[var(--pl)] h-[var(--ph)] w-[var(--pw)] -translate-x-1/2 transition-all duration-700 ease-[cubic-bezier(.3,0,.1,1)] md:top-[var(--t)] md:left-[var(--l)] md:h-[var(--h)] md:w-[var(--w)]",
                off === 0 ? "z-10" : "z-0",
                !shown && "pointer-events-none opacity-0",
              )}
              style={{
                "--l": `${left}%`,
                "--w": `${width}%`,
                "--t": `${top}%`,
                "--h": `${height}%`,
                "--pl": `${pl}%`,
                "--pw": `${pw}%`,
                "--pt": off === 0 ? "4%" : "8%",
                "--ph": off === 0 ? "96%" : "78%",
                transform: `rotateY(${tilt}deg)`,
              }}
            >
              <Photo
                name={a.photo}
                decorative
                className={cn("size-full", off === 0 ? "rounded-[1.75rem]" : "rounded-[1.5rem]")}
                sizes="(min-width: 768px) 320px, 66vw"
                eager={Math.abs(off) < 2}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-8 flex justify-center gap-1.5">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Previous album"
          className="border-foreground/30 hover:border-foreground grid size-13 place-items-center rounded-full border"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Next album"
          className="bg-gold text-deep hover:bg-gold-soft grid h-13 w-22 place-items-center rounded-full"
        >
          <ArrowRight className="size-5" aria-hidden />
        </button>
      </div>
    </section>
  );
}

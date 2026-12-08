import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useRef, useState } from "react";
import { Chip, Photo, photoZoom, Skeleton } from "@/components/site/ui";
import { photo } from "@/content/images";
import type { Content, Crop, GalleryItem } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const crops: Record<Crop, string> = {
  arch: "arch",
  pill: "rounded-full",
  circle: "rounded-full",
  card: "rounded-card",
};

function ratio(item: GalleryItem, media: Content["media"]) {
  if (item.crop === "circle") return 1;
  if (item.crop === "arch") return 0.74;
  if (item.crop === "pill") return 0.62;
  const p = photo(item.photo, media);
  return Math.min(1.5, Math.max(0.75, p.width / p.height));
}

function Lightbox({
  items,
  index,
  setIndex,
}: {
  items: GalleryItem[];
  index: number | null;
  setIndex: (i: number | null) => void;
}) {
  const { content } = useStore();
  const media = content.media;
  const startX = useRef(0);
  const item = index === null ? undefined : items[index];
  const move = (by: number) =>
    index !== null && setIndex((index + by + items.length) % items.length);
  const p = item ? photo(item.photo, media) : null;
  const control = "glass grid size-13 place-items-center rounded-full hover:bg-white/25";
  return (
    <Dialog.Root open={!!item} onOpenChange={(o) => !o && setIndex(null)}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") move(-1);
            if (e.key === "ArrowRight") move(1);
          }}
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            const dx = e.clientX - startX.current;
            if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
          }}
          className="fixed inset-0 z-[70] flex touch-pan-y flex-col bg-[#0a2226]/97 text-white outline-none"
        >
          <div className="flex justify-end p-4">
            <Dialog.Close aria-label="Close" className={control}>
              <X aria-hidden />
            </Dialog.Close>
          </div>
          {p && item && (
            <figure className="flex min-h-0 flex-1 flex-col items-center px-4 pb-28 md:px-24 md:pb-8">
              <img
                src={p.src}
                srcSet={p.srcSet}
                sizes="90vw"
                width={p.width}
                height={p.height}
                alt={p.alt}
                draggable={false}
                className="min-h-0 w-auto flex-1 rounded-3xl object-contain"
              />
              <figcaption className="mt-4 text-center">
                <Dialog.Title className="display-3">{item.caption}</Dialog.Title>
                <span className="text-sm text-white/75">
                  {(index ?? 0) + 1} of {items.length}
                </span>
              </figcaption>
            </figure>
          )}
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => move(-1)}
            className={cn(
              control,
              "absolute bottom-6 left-1/3 md:top-1/2 md:bottom-auto md:left-6",
            )}
          >
            <ChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => move(1)}
            className={cn(
              control,
              "absolute right-1/3 bottom-6 md:top-1/2 md:right-6 md:bottom-auto",
            )}
          >
            <ChevronRight aria-hidden />
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function GalleryWall({ album, setAlbum }: { album: string; setAlbum: (a: string) => void }) {
  const { content, ready, t } = useStore();
  const [open, setOpen] = useState<number | null>(null);
  const items = content.gallery.filter(
    (g) => !g.hidden && g.childConsent && (album === "all" || g.album === album),
  );
  const columns = "columns-2 gap-3 md:columns-3 md:gap-5 lg:columns-4 3xl:columns-5";

  return (
    <div className="3xl:max-w-[1800px] mx-auto max-w-[1264px] px-5 md:px-8">
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter the gallery">
        <Chip active={album === "all"} onClick={() => setAlbum("all")}>
          {t("All")}
        </Chip>
        {content.albums.map((a) => (
          <Chip key={a.id} active={album === a.id} onClick={() => setAlbum(a.id)}>
            {t(a.title)}
          </Chip>
        ))}
        <Chip active={album === "videos"} onClick={() => setAlbum("videos")}>
          {t("Videos")}
        </Chip>
      </div>

      {album === "videos" ? (
        <div className="grid gap-5 md:grid-cols-3">
          {["Worship", "Testimonies", "Outreach"].map((v) => (
            <div
              key={v}
              className="bg-band rounded-card text-link grid aspect-video place-content-center justify-items-center gap-3"
            >
              <span className="grid size-14 place-items-center rounded-full border border-current">
                <Play className="ml-0.5" aria-hidden />
              </span>
              <span className="text-foreground text-center">
                {v}
                <br />
                <span className="text-sm">[VIDEO TO UPLOAD]</span>
              </span>
            </div>
          ))}
        </div>
      ) : !ready ? (
        <div className={columns}>
          {(["arch", "card", "circle", "card", "arch", "card", "card", "circle"] as const).map(
            (s, i) => (
              <Skeleton key={i} shape={s} className="mb-3 w-full break-inside-avoid md:mb-5" />
            ),
          )}
        </div>
      ) : (
        <ul className={columns}>
          {items.map((g, i) => (
            <li key={g.id} className="mb-3 break-inside-avoid md:mb-5">
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open photo: ${g.caption}`}
                className={cn("group relative block w-full overflow-hidden", crops[g.crop])}
              >
                <Photo
                  name={g.photo}
                  className="w-full"
                  imgClassName={photoZoom}
                  style={{ aspectRatio: ratio(g, content.media) }}
                  sizes="(min-width: 1024px) 300px, 46vw"
                />
                <span className="from-deep/85 absolute inset-0 flex items-end justify-center bg-linear-to-t to-transparent to-55% p-5 text-center font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {g.caption}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Lightbox items={items} index={open} setIndex={setOpen} />
    </div>
  );
}

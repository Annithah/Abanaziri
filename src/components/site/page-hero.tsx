import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import type { PhotoName } from "@/content/images";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Duotone } from "./ui";

export function Breadcrumb({ current, className }: { current: string; className?: string }) {
  const { t } = useStore();
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="eyebrow flex flex-wrap items-center gap-2">
        <li>
          <Link to="/" className="py-2 hover:underline">
            {t("Home")}
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="size-4" />
        </li>
        <li aria-current="page">{t(current)}</li>
      </ol>
    </nav>
  );
}

interface PageHeroProps {
  photo: PhotoName;
  children: ReactNode;
  /** curved = convex bottom edge (Contact); flat = straight (Events, details). */
  edge?: "curved" | "flat";
  className?: string;
  position?: string;
}

/** Duotone photo banner for inner pages. */
export function PageHero({ photo, children, edge = "flat", className, position }: PageHeroProps) {
  return (
    <section
      className={cn(
        "text-ivory relative isolate overflow-hidden",
        edge === "curved" &&
          "[border-bottom-left-radius:50%_4rem] [border-bottom-right-radius:50%_4rem] md:[border-bottom-left-radius:50%_6rem] md:[border-bottom-right-radius:50%_6rem]",
        className,
      )}
    >
      <Duotone
        name={photo}
        eager
        decorative
        sizes="100vw"
        light="#4b929c"
        className="-z-20"
        {...(position ? { position } : {})}
      />
      <div className="from-deep/90 via-deep/55 to-deep/35 absolute inset-0 -z-10 bg-linear-to-t" />
      {children}
    </section>
  );
}

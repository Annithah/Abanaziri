import { cn } from "@/lib/utils";
import { ARC_PATH, CROSS_PATH, MAN_PATH, MARK_VIEWBOX, SWOOSH_PATH } from "./brand-paths";

/** The logo mark in currentColor, built from the real logo paths. Decorative. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={cn("h-10", className)} fill="currentColor" aria-hidden>
      <path d={ARC_PATH} />
      <path d={SWOOSH_PATH} />
      <path d={MAN_PATH} />
    </svg>
  );
}

/** The small pattern cross: used for bullets, counters and icons. */
export function CrossIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-10 -11 20 22"
      className={cn("inline-block size-4 shrink-0", className)}
      fill="currentColor"
      aria-hidden
    >
      <path d={CROSS_PATH} />
    </svg>
  );
}

/** The logo swoosh lying on its side: active links and small flourishes. */
export function SwooshIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 10" className={cn("h-2", className)} fill="currentColor" aria-hidden>
      <path d="M1 2C14 9 44 10 59 1 46 5 16 6 1 2Z" />
    </svg>
  );
}

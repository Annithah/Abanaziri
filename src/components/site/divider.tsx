import { CrossIcon } from "@/components/patterns/mark";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

/** A single swoosh that draws itself between two quiet sections. */
export function SwooshDivider({ className }: { className?: string }) {
  const ref = useInView<HTMLDivElement>(0.6);
  return (
    <div ref={ref} className={cn("divider wrap flex items-center justify-center", className)}>
      <svg viewBox="0 0 600 40" className="text-primary h-8 w-full max-w-lg" aria-hidden>
        <path
          d="M6 8C150 46 450 46 594 8"
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="swoosh-draw"
        />
      </svg>
      <CrossIcon className="text-gold absolute size-4" />
    </div>
  );
}

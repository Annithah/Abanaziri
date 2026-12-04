import { cn } from "@/lib/utils";

type LogoTone = "teal" | "gold" | "white" | "deep-teal";

/** Always the real logo SVG file, never typed text. "auto" = teal on light, gold on dark. */
export function Logo({
  tone = "auto",
  className,
}: {
  tone?: LogoTone | "auto";
  className?: string;
}) {
  const img = (t: LogoTone, extra?: string) => (
    <img
      src={`/brand/logos/abanaziri-logo-${t}.svg`}
      width={1050}
      height={505}
      alt="Abanaziri Ministry"
      className={cn("h-auto", className, extra)}
    />
  );
  if (tone !== "auto") return img(tone);
  return (
    <>
      {img("teal", "dark:hidden")}
      {img("gold", "hidden dark:block")}
    </>
  );
}

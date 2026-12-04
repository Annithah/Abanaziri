import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** A live page at its real pixel width, scaled down to fit the frame. */
export function Screen({
  path,
  width,
  height,
  label,
}: {
  path: string;
  width: number;
  height: number;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div
      ref={ref}
      className="bg-band relative w-full overflow-hidden"
      style={{ aspectRatio: `${width} / ${height}`, borderRadius: "inherit" }}
    >
      {scale > 0 && (
        <iframe
          src={path}
          title={`${path} on ${label}`}
          tabIndex={-1}
          scrolling="no"
          className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
          style={{ width, height, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}

const body = "bg-[#14181a] shadow-[0_24px_50px_-18px_rgb(14_47_52/.55)]";

export function Tv({ path }: { path: string }) {
  return (
    <div>
      <div className={cn(body, "rounded-[.6cqw] p-[.45cqw]")}>
        <Screen path={path} width={2560} height={1440} label="a big screen" />
      </div>
      <div className="mx-auto flex w-3/5 justify-between">
        <span className="h-[1.6cqw] w-[.5cqw] -skew-x-12 bg-[#14181a]" />
        <span className="h-[1.6cqw] w-[.5cqw] skew-x-12 bg-[#14181a]" />
      </div>
    </div>
  );
}

function Pc({ path }: { path: string }) {
  return (
    <div>
      <div className={cn(body, "rounded-[.9cqw] p-[.5cqw] pb-0")}>
        <Screen path={path} width={1440} height={860} label="a computer" />
        <div className="h-[1.9cqw]" />
      </div>
      <div className="mx-auto h-[3cqw] w-[16%] bg-linear-to-b from-[#9ba5a6] to-[#d3d8d7] [clip-path:polygon(10%_0,90%_0,100%_100%,0_100%)]" />
      <div className="mx-auto h-[.35cqw] w-[26%] rounded-full bg-[#b5bdbc]" />
    </div>
  );
}

function Tablet({ path }: { path: string }) {
  return (
    <div className={cn(body, "rounded-[1.5cqw] p-[.75cqw]")}>
      <div className="rounded-[.8cqw]">
        <Screen path={path} width={834} height={1194} label="an iPad" />
      </div>
    </div>
  );
}

function Phone({ path }: { path: string }) {
  return (
    <div className={cn(body, "relative rounded-[1.5cqw] p-[.4cqw]")}>
      <div className="rounded-[1.15cqw]">
        <Screen path={path} width={390} height={844} label="a phone" />
      </div>
      <span className="absolute top-[.8cqw] left-1/2 h-[.5cqw] w-[2.2cqw] -translate-x-1/2 rounded-full bg-[#14181a]" />
    </div>
  );
}

/** Four devices standing together. Frames only load while the scene is near the screen. */
export function DeviceScene({
  path,
  title,
  deep,
}: {
  path: string;
  title: string;
  deep?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(!!e?.isIntersecting), {
      rootMargin: "200px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure
      ref={ref}
      className={cn(
        "rounded-panel relative overflow-hidden px-[3%] pt-8 md:pt-12",
        deep ? "bg-deep text-ivory" : "from-muted to-[#e3dccb] bg-linear-to-b dark:to-[#0e2f34]",
      )}
    >
      <figcaption className="display-2 px-2">{title}</figcaption>
      <div className="@container relative mt-8 aspect-[1.55] md:mt-10 md:aspect-[1.78]">
        <div
          className={cn(
            "absolute inset-x-[-10%] bottom-0 h-[17%]",
            deep ? "bg-white/[.06]" : "bg-[#d6cbb3]/60 dark:bg-white/[.05]",
          )}
          aria-hidden
        />
        {near && (
          <>
            <div className="absolute top-0 left-[13%] w-[70%]">
              <Tv path={path} />
            </div>
            <div className="absolute bottom-[6%] left-0 w-[41%]">
              <Pc path={path} />
            </div>
            <div className="absolute right-[10.5%] bottom-[5%] w-[21%]">
              <Tablet path={path} />
            </div>
            <div className="absolute right-0 bottom-[3%] w-[12%]">
              <Phone path={path} />
            </div>
          </>
        )}
      </div>
    </figure>
  );
}

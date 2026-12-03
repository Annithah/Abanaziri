import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Constellation } from "@/components/patterns/constellation";
import { Logo } from "@/components/site/logo";
import { QrCode } from "@/components/site/qr-code";
import { pageHead } from "@/lib/page-head";
import { useStore } from "@/lib/store";
import { currentWord } from "@/lib/words";

export const Route = createFileRoute("/display")({
  head: () =>
    pageHead("Sunday Display", "The verse of the week, the next event and a giving code."),
  component: Display,
});

/** For the church screen: sized in viewport units so it fills any TV, and needs no interaction. */
function Display() {
  const { content } = useStore();
  const [giveUrl, setGiveUrl] = useState("");
  useEffect(() => setGiveUrl(`${location.origin}/give`), []);
  const word = currentWord(content.words);
  const event = content.events.find((e) => e.featured) ?? content.events[0];

  return (
    <main className="bg-deep text-ivory relative isolate flex min-h-svh flex-col justify-between gap-[3vmin] overflow-hidden p-[4.5vmin]">
      <div className="absolute inset-0 -z-10">
        <Constellation edge="right" density={1.4} />
      </div>
      <Logo tone="gold" className="w-[30vmin]" />
      {word && (
        <div className="max-w-[78vw]">
          <p className="script text-gold text-[20vmin] leading-[.75]" lang="rw">
            {word.word}
          </p>
          <h1 className="font-display mt-[4vmin] text-[clamp(1.75rem,7.4vmin,9rem)] leading-[1.12] font-medium text-balance">
            “{word.verse}”
          </h1>
          <p className="text-gold-soft mt-[2.4vmin] text-[clamp(1.1rem,3.4vmin,4rem)]">
            {word.reference}
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-[4vmin] border-t border-white/25 pt-[4vmin]">
        {event && (
          <div>
            <p className="text-[clamp(1rem,2.8vmin,3rem)] text-white/80">Next gathering</p>
            <p className="font-display text-[clamp(1.6rem,6vmin,7rem)] leading-tight">
              {event.title}
            </p>
            <p className="text-[clamp(1rem,2.8vmin,3rem)]">
              {event.date
                ? new Date(event.date).toLocaleString("en-AU", {
                    dateStyle: "full",
                    timeStyle: "short",
                  })
                : "[DATE & TIME TO CONFIRM]"}
            </p>
          </div>
        )}
        <div className="flex items-center gap-[3vmin]">
          <p className="text-right text-[clamp(1rem,3.2vmin,3.4rem)] leading-tight">
            Scan
            <br />
            to give
          </p>
          <QrCode text={giveUrl} className="size-[22vmin]" />
        </div>
      </div>
    </main>
  );
}

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { ARC_PATH } from "@/components/patterns/brand-paths";
import { Card, Fact, Photo } from "@/components/site/ui";
import type { Testimony } from "@/content/types";
import { cn } from "@/lib/utils";

const BARS = 22;
const barHeight = (i: number, seed: number) =>
  0.42 + 0.58 * Math.abs(Math.sin(i * 1.7 + seed) * Math.cos(i * 0.6 + seed * 2));

/** A waveform drawn from tiny logo arcs that rise and turn gold as the audio plays. */
export function ArcWaveform({
  progress,
  playing,
  seed = 1,
  className,
}: {
  progress: number;
  playing: boolean;
  seed?: number;
  className?: string;
}) {
  return (
    <svg viewBox={`0 0 ${BARS * 12} 44`} className={cn("h-11 w-full", className)} aria-hidden>
      {Array.from({ length: BARS }, (_, i) => {
        const done = i / BARS < progress;
        const s = barHeight(i, seed) * 0.17;
        return (
          <path
            key={i}
            d={ARC_PATH}
            fill={done ? "#C9A13B" : "currentColor"}
            opacity={done ? 1 : 0.4}
            transform={`translate(${i * 12} ${(42 - 219 * s - (done && playing ? 2 : 0)).toFixed(1)}) scale(${(s * 0.55).toFixed(3)} ${s.toFixed(3)}) translate(-865 -527)`}
            style={{ transition: "fill .3s, opacity .3s" }}
          />
        );
      })}
    </svg>
  );
}

export const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Prototype player: recordings do not exist yet, so playback is simulated and silent. */
export function usePlayer(seconds: number) {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setAt((v) => {
        if (v + 0.25 < seconds) return v + 0.25;
        setPlaying(false);
        return 0;
      });
    }, 250);
    return () => clearInterval(timer);
  }, [playing, seconds]);
  return { playing, at, progress: at / seconds, toggle: () => setPlaying((p) => !p) };
}

export function VoiceCard({
  voice,
  seed,
  className,
}: {
  voice: Testimony;
  seed: number;
  className?: string;
}) {
  const { playing, at, progress, toggle } = usePlayer(voice.seconds);
  return (
    <Card className={cn("flex h-full flex-col p-5", className)}>
      <div className="flex gap-5">
        <Photo
          name={voice.photo}
          decorative
          className="w-28 shrink-0 rounded-[100px_100px_18px_18px] aspect-[3/4]"
          sizes="160px"
        />
        <div className="flex flex-col justify-center">
          <span className="text-link text-sm font-semibold">{voice.topic}</span>
          <h3 className="display-3 mt-1">{voice.title}</h3>
          <p className="text-muted-foreground mt-2 text-[.9375rem]">
            <Fact>{voice.speaker}</Fact>
          </p>
        </div>
      </div>
      <div className="text-link mt-5 flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={`${playing ? "Pause" : "Play"}: ${voice.title}`}
          className="bg-primary text-primary-foreground grid size-12 shrink-0 place-items-center rounded-full transition-transform hover:scale-105"
        >
          {playing ? (
            <Pause className="size-5 fill-current" aria-hidden />
          ) : (
            <Play className="ml-0.5 size-5 fill-current" aria-hidden />
          )}
        </button>
        <ArcWaveform progress={progress} playing={playing} seed={seed} />
        <span className="text-muted-foreground text-sm tabular-nums">{clock(at)}</span>
      </div>
      <details className="mt-auto pt-4 text-[.9375rem]">
        <summary className="text-link w-fit py-1 font-medium">Read the transcript</summary>
        <p className="text-muted-foreground mt-2">
          <Fact>{voice.transcript}</Fact>
        </p>
      </details>
      <p className="text-muted-foreground mt-2 text-sm">
        <Fact>[AUDIO TO RECORD] Silent preview</Fact>
      </p>
    </Card>
  );
}

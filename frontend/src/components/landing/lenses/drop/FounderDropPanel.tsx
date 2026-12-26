import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import {
  WAVEFORM_DELAY_CYCLE,
  WAVEFORM_DELAY_STEP_SECONDS,
  WAVEFORM_DURATION_SECONDS,
  WAVEFORM_HEIGHTS,
  WAVEFORM_PLAYED_BARS,
} from "@/components/landing/lenses/data/waveform-heights";
import type { FounderDrop } from "@/types";

interface FounderDropPanelProps {
  drop?: FounderDrop;
}

export default function FounderDropPanel({ drop }: FounderDropPanelProps) {
  if (!drop) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center">
        <p className="font-inter text-sm text-tsl-grey">
          No founder drops published yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="relative h-11 w-11 overflow-hidden rounded-full bg-tsl-surface">
          <SafeImage unoptimized
            src={drop.avatarUrl}
            alt={drop.founderName}
            fill
            sizes="44px"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-white/85">
            {drop.founderName}
          </p>
          <p className="text-[10px] text-white/35">
            {drop.founderRole} · {drop.startupName}
          </p>
        </div>
        {drop.duration ? (
          <span className="ml-auto rounded-full bg-white/[0.04] px-2.5 py-1 text-[9px] tracking-[0.01em] text-white/40">
            {drop.duration}
          </span>
        ) : null}
      </div>

      <div className="rounded-3xl bg-tsl-blue/[0.05] p-6 sm:p-8">
        <span className="font-display text-4xl leading-none text-tsl-blue/40">
          &ldquo;
        </span>
        <p className="mt-2 font-inter text-lg font-medium leading-snug tracking-[-0.02em] text-white/90 sm:text-xl">
          {drop.quote}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href={`/founder-drops/${drop.slug}`}
          aria-label={`Listen to ${drop.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tsl-blue text-black transition-transform hover:scale-105"
        >
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </Link>
        <div className="flex h-11 flex-1 items-center gap-[3px]">
          {WAVEFORM_HEIGHTS.map((height, index) => (
            <span
              key={index}
              className={`lens-wave-bar w-full rounded-full ${
                index < WAVEFORM_PLAYED_BARS ? "bg-tsl-blue/70" : "bg-white/15"
              }`}
              style={
                {
                  height: `${height}%`,
                  "--lens-wave-delay": `${
                    (index % WAVEFORM_DELAY_CYCLE) * WAVEFORM_DELAY_STEP_SECONDS
                  }s`,
                  "--lens-wave-duration": `${WAVEFORM_DURATION_SECONDS}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <span className="shrink-0 text-[10px] tracking-[0.01em] text-tsl-grey">
          Founder drop
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="font-inter text-xs text-tsl-grey">
          &ldquo;{drop.title}&rdquo;
        </p>
        <Link
          href="/founder-drops"
          className="group inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.01em] text-tsl-blue hover:text-tsl-white"
        >
          All drops
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
}

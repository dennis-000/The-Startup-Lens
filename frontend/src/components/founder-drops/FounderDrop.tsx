"use client";

import { useState } from "react";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { Play, Volume2, ArrowUpRight, Mic } from "lucide-react";
import type { FounderDrop as FounderDropRecord } from "@/types";

interface FounderDropProps {
  drop?: FounderDropRecord;
}

export default function FounderDrop({ drop }: FounderDropProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!drop) return null;

  return (
    <section className="pt-36 sm:pt-48 lg:pt-56 pb-24 sm:pb-32 bg-tsl-black-soft border-y border-tsl-dark-grey/40 relative overflow-hidden">
      <div className="max-w-container mx-auto px-6 sm:px-10 lg:px-16 xl:px-20">

        <div className="w-full flex justify-center mb-8 sm:mb-12 pb-2">
          <span className="font-mono text-base sm:text-lg uppercase tracking-widest text-tsl-white font-semibold border-b-2 border-tsl-white pb-1 inline-block">
            RAW UNFILTERED REELS
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 space-y-4 sm:space-y-0">
          <div>
            <h2 className="heading-section text-tsl-white flex items-center space-x-3">
              <span>FOUNDER DROP</span>
              <Mic className="w-6 h-6 text-tsl-blue" />
            </h2>
          </div>

          <Link
            href="/founder-drops"
            className="group inline-flex min-h-11 items-center space-x-2 text-xs font-mono uppercase tracking-widest text-tsl-grey hover:text-tsl-blue transition-colors"
          >
            <span>EXPLORE ALL DROPS</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-tsl-black border border-tsl-dark-grey p-6 sm:p-10 relative">

          <div className="lg:col-span-6 relative aspect-[16/10] sm:aspect-[16/9] bg-tsl-surface border border-tsl-dark-grey overflow-hidden group">
            <SafeImage unoptimized
              src={drop.videoThumbnailUrl}
              alt=""
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105 filter grayscale-[20%]"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-tsl-black/40 group-hover:bg-tsl-black/20 transition-all duration-300" />

            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
              aria-label={isPlaying ? "Pause video drop" : "Play video drop"}
              aria-pressed={isPlaying}
            >
              <div className="w-16 h-16 rounded-full bg-tsl-blue text-tsl-black flex items-center justify-center hover:bg-tsl-white transition-all">
                <Play className="w-6 h-6 fill-tsl-black ml-1" />
              </div>
            </button>

            <div className="absolute bottom-4 left-4 flex items-center space-x-2 bg-tsl-black/80 backdrop-blur-md px-3 py-1 border border-tsl-dark-grey text-xs font-mono text-tsl-white">
              <Volume2 className="w-3.5 h-3.5 text-tsl-blue" />
              <span>{drop.duration ? `${drop.duration} · ` : ""}FOUNDER DROP</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between space-y-6 lg:pl-6">
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-tsl-surface border border-tsl-dark-grey text-[10px] font-mono text-tsl-blue uppercase tracking-widest">
                <span>FOUNDER LESSON #{drop.id}</span>
              </div>

              <blockquote className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight text-tsl-white leading-tight">
                &ldquo;{drop.quote}&rdquo;
              </blockquote>

              <p className="text-tsl-grey text-sm font-sans leading-relaxed">
                Raw progress insights straight from founders on the ground. No corporate fluff, just hard lessons learned building in Africa.
              </p>
            </div>

            <div className="pt-6 border-t border-tsl-dark-grey/60 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-tsl-dark-grey">
                  <SafeImage unoptimized
                    src={drop.avatarUrl}
                    alt=""
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="text-sm font-bold text-tsl-white font-display uppercase tracking-wide">
                    {drop.founderName}
                  </div>
                  <div className="text-xs font-mono text-tsl-grey">
                    {drop.founderRole} @ <span className="text-tsl-blue">{drop.startupName}</span>
                  </div>
                </div>
              </div>

              <Link
                href={`/founder-drops/${drop.slug}`}
                className="inline-flex min-h-11 items-center px-4 py-2 bg-tsl-surface border border-tsl-dark-grey text-xs font-mono uppercase tracking-wider text-tsl-white hover:border-tsl-blue hover:text-tsl-blue transition-all"
              >
                WATCH DROP
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

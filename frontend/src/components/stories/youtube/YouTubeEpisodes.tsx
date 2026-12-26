"use client";

import { useState } from "react";
import SafeImage from "@/components/shared/SafeImage";
import { ArrowUpRight, Play, X } from "lucide-react";
import { YOUTUBE_CHANNEL_URL, type YouTubeEpisode } from "@/lib/youtube";

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
};

interface YouTubeEpisodesProps {
  episodes: YouTubeEpisode[];
}

export default function YouTubeEpisodes({ episodes }: YouTubeEpisodesProps) {
  const [activeEpisode, setActiveEpisode] = useState<YouTubeEpisode | null>(
    null
  );

  return (
    <section className="border-t border-tsl-surface-border py-16 sm:py-20">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-tsl-blue">
              <Play className="h-3.5 w-3.5" />
              Latest Documentary Episodes
            </p>
            <h2 className="mt-2 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
              Watch on YouTube
            </h2>
          </div>

          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-tsl-blue hover:underline"
          >
            <span>@thestartuplens2 on YouTube</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {episodes.length === 0 ? (
          <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[24px] border border-tsl-surface-border bg-tsl-surface-elevated p-8 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-xl font-bold uppercase text-tsl-white">
                New episodes publish directly from our YouTube channel
              </h3>
              <p className="mt-2 max-w-xl font-inter text-sm text-tsl-white-soft">
                Watch founder interviews, startup documentaries, and behind-the-scenes
                stories on The Startup Lens YouTube channel.
              </p>
            </div>
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-tsl-blue px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-tsl-black transition-opacity hover:opacity-90"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Watch Channel</span>
            </a>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {episodes.map((ep) => (
              <div
                key={ep.id}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-tsl-surface-border bg-tsl-surface-elevated transition-all duration-300 hover:border-tsl-blue hover:shadow-[0_16px_40px_-18px_rgba(0,212,255,0.35)]"
              >
                <button
                  type="button"
                  onClick={() => setActiveEpisode(ep)}
                  className="relative aspect-video w-full overflow-hidden bg-tsl-surface text-left"
                  aria-label={`Play ${ep.title}`}
                >
                  <SafeImage
                    src={ep.thumbnailUrl}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-tsl-blue text-tsl-black shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <Play className="h-5 w-5 fill-current pl-0.5" />
                    </span>
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <button
                    type="button"
                    onClick={() => setActiveEpisode(ep)}
                    className="text-left"
                  >
                    <h3 className="line-clamp-2 font-display text-lg font-bold uppercase leading-snug tracking-tight text-tsl-white transition-colors group-hover:text-tsl-blue">
                      {ep.title}
                    </h3>
                  </button>

                  <div className="mt-4 flex items-center justify-between border-t border-tsl-surface-border pt-3 font-mono text-[11px] text-tsl-grey">
                    <span>
                      {new Date(ep.publishedAt).toLocaleDateString(
                        "en-US",
                        DATE_FORMAT
                      )}
                    </span>
                    <a
                      href={ep.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-tsl-blue hover:underline"
                    >
                      <span>YouTube</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeEpisode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeEpisode.title}
          onClick={() => setActiveEpisode(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0A0A0A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
              <p className="truncate font-display text-sm font-bold uppercase text-white">
                {activeEpisode.title}
              </p>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                aria-label="Close video player"
                className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeEpisode.id}?autoplay=1`}
                title={activeEpisode.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

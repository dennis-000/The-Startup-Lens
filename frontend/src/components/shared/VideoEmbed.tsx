"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

function embedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl);
    if (url.hostname.includes("youtube.com") || url.hostname.includes("youtu.be")) {
      const id =
        url.searchParams.get("v") ||
        url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    if (url.hostname.includes("vimeo.com")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export default function VideoEmbed({
  videoUrl,
  thumbnailUrl,
  title,
  variant = "landscape",
  analyticsLabel,
}: {
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  title: string;
  variant?: "landscape" | "portrait";
  analyticsLabel?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const embed = videoUrl ? embedUrl(videoUrl) : null;
  const isDirectFile = Boolean(
    videoUrl && /\.(mp4|webm|mov)(\?|#|$)/i.test(videoUrl)
  );
  const frameClass =
    variant === "portrait"
      ? "relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-black"
      : "relative aspect-video w-full overflow-hidden rounded-[2rem] border border-white/10 bg-black";

  if (playing && isDirectFile && videoUrl) {
    return (
      <div className={frameClass}>
        <video src={videoUrl} title={title} controls autoPlay playsInline className="h-full w-full" />
      </div>
    );
  }

  if (playing && embed) {
    return (
      <div className={frameClass}>
        <iframe
          src={embed}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  }

  const inner = (
    <>
      {thumbnailUrl?.trim() ? (
        <Image unoptimized src={thumbnailUrl.trim()} alt={title} fill className="object-cover" priority sizes="(max-width: 1024px) 100vw, 960px" />
      ) : (
        <div className="absolute inset-0 bg-[#12202F]" />
      )}
      <div className="absolute inset-0 flex items-center justify-center bg-tsl-black/40">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#BFE6FA] text-[#12202F] transition-transform hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100">
          <Play className="ml-1 h-8 w-8 fill-current" />
        </span>
      </div>
    </>
  );

  const className = `group block text-left ${frameClass} bg-tsl-surface`;
  const playLabel = analyticsLabel ?? `Play video: ${title}`;

  if (embed || isDirectFile) {
    return (
      <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`} data-analytics-event="video_play" data-analytics-label={playLabel} className={className}>
        {inner}
      </button>
    );
  }
  if (videoUrl) {
    return (
      <a href={videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch video: ${title}`} data-analytics-event="video_play" data-analytics-label={playLabel} className={className}>
        {inner}
      </a>
    );
  }
  return <div className={className}>{inner}</div>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, VolumeX } from "lucide-react";

function embedUrl(videoUrl: string, autoplayMuted = false): string | null {
  try {
    const url = new URL(videoUrl);
    if (url.hostname.includes("youtube.com") || url.hostname.includes("youtu.be")) {
      const id =
        url.searchParams.get("v") ||
        url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${autoplayMuted ? 1 : 0}&playsinline=1&rel=0` : null;
    }
    if (url.hostname.includes("vimeo.com")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1&muted=${autoplayMuted ? 1 : 0}&playsinline=1` : null;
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
  autoplayMuted = false,
}: {
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  title: string;
  variant?: "landscape" | "portrait";
  analyticsLabel?: string;
  autoplayMuted?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setVisible(true); io.disconnect(); }
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [autoplayAllowed, setAutoplayAllowed] = useState(false);
  const firedAutoplay = useRef(false);
  useEffect(() => {
    if (!autoplayMuted) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saver = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    if (!reduced && !saver) setAutoplayAllowed(true);
  }, [autoplayMuted]);
  const embed = videoUrl ? embedUrl(videoUrl, autoplayMuted && autoplayAllowed) : null;
  const shouldAutoplay = visible && autoplayMuted && autoplayAllowed && Boolean(embed || (videoUrl && /\.(mp4|webm|mov)(\?|#|$)/i.test(videoUrl)));
  useEffect(() => {
    if (!shouldAutoplay || firedAutoplay.current) return;
    firedAutoplay.current = true;
    window.dispatchEvent(new CustomEvent("tsl:analytics", {
      detail: { eventType: "video_play", label: `autoplay_muted: ${analyticsLabel ?? title}` },
    }));
  }, [shouldAutoplay, analyticsLabel, title]);
  const isDirectFile = Boolean(
    videoUrl && /\.(mp4|webm|mov)(\?|#|$)/i.test(videoUrl)
  );
  const frameClass =
    variant === "portrait"
      ? "relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-black"
      : "relative aspect-video w-full overflow-hidden rounded-[2rem] border border-white/10 bg-black";

  if ((playing || shouldAutoplay) && isDirectFile && videoUrl) {
    return (
      <div ref={frameRef} className={frameClass}>
        <video src={videoUrl} title={title} controls autoPlay muted={shouldAutoplay && !playing} playsInline className="h-full w-full" />
      </div>
    );
  }

  if ((playing || shouldAutoplay) && embed) {
    return (
      <div>
      <div ref={frameRef} className={frameClass}>
        <iframe
          src={embed}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
      {shouldAutoplay && !playing ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm text-white/80" data-analytics-event="video_play" data-analytics-label={`autoplay_muted: ${analyticsLabel ?? title}`}>
          <VolumeX className="h-4 w-4" aria-hidden="true" /> Playing muted — tap the speaker in the player to unmute.
        </p>
      ) : null}
      </div>
    );
  }

  if (autoplayMuted && !visible && !playing) {
    return <div ref={frameRef} className={frameClass} aria-label={title} />;
  }
  const inner = (
    <>
      {thumbnailUrl?.trim() ? (
        <Image src={thumbnailUrl.trim()} alt={title} fill className="object-cover" loading="lazy" quality={70} sizes="(max-width: 1024px) 100vw, 960px" />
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

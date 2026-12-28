import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Heart, MapPin, Volume2 } from "lucide-react";
import type { PublicStartup } from "@/lib/api/public";
import { getStageTone } from "@/components/startups/stages/model/stageTone";

interface StartupCardProps {
  startup: PublicStartup;
  index: number;
  priority?: boolean;
}

export default function StartupCard({
  startup,
  index,
  priority = false,
}: StartupCardProps) {
  const tone = getStageTone(startup.stage);
  const order = String(index + 1).padStart(2, "0");
  const founder = startup.founders[0];
  const hasVoice =
    Boolean(startup.audioUrl) || Boolean(startup.spotifyEpisodeUrl);

  return (
    <Link
      href={`/startups/${startup.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-tsl-surface-elevated transition-colors duration-300 border border-tsl-surface-border/80 hover:border-tsl-blue/60 hover:shadow-[0_16px_40px_-18px_rgba(56,189,248,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-tsl-surface">
        {startup.coverImageUrl ? (
          <SafeImage
            src={startup.coverImageUrl}
            alt={`Illustrative ${startup.category} image for ${startup.name}`}
            fill
            priority={priority}
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        ) : null}

        {/* One flex row per edge so category/stage chips shrink and
            truncate instead of overlapping on narrow cards. */}
        <span className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="min-w-0 truncate rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-semibold tracking-[0.01em] text-[#12202F]">
            {startup.category}
          </span>
          <span
            className={`inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-medium tracking-[0.01em] ${tone.chip}`}
          >
            <span className={`h-1 w-1 shrink-0 rounded-full ${tone.dot}`} />
            <span className="truncate">{startup.stage}</span>
          </span>
        </span>

        <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-tsl-black/80 px-2.5 py-1 font-sans text-[9px] tracking-[0.01em] text-tsl-white backdrop-blur-sm">
            <span className="h-1 w-1 rounded-full bg-tsl-blue" />
            {order}
          </span>
          {hasVoice && (
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-tsl-black/80 px-2.5 py-1 text-[9px] tracking-[0.01em] text-tsl-white backdrop-blur-sm">
              <Volume2 className="h-3 w-3 shrink-0 text-tsl-blue" />
              <span className="truncate">Voice dispatch</span>
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-xl font-bold leading-[1.05] tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue sm:text-[26px]">
            {startup.name}
          </h3>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-tsl-surface-border bg-tsl-surface text-tsl-white transition-colors duration-300 group-hover:border-tsl-blue group-hover:bg-tsl-blue group-hover:text-tsl-black">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className="mt-3 line-clamp-2 font-inter text-sm leading-relaxed text-tsl-white-soft/80 sm:text-base">
          {startup.tagline}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] tracking-[0.01em] text-tsl-grey">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-tsl-blue" />
            {startup.city ? `${startup.city}, ` : ""}
            {startup.country}
          </span>
          <span className="flex items-center gap-1.5">
            <Heart className="h-3 w-3 text-tsl-blue" />
            {startup.cheersCount ?? 0} cheers
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-6">
          {founder ? (
            <span className="flex min-w-0 items-center gap-3">
              <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-tsl-surface">
                <SafeImage
                  src={founder.avatarUrl}
                  alt={founder.name}
                  fill
                  unoptimized
                  sizes="32px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-medium text-tsl-white">
                  {founder.name}
                </span>
                <span className="block truncate text-[9px] tracking-[0.01em] text-tsl-grey">
                  {founder.role}
                </span>
              </span>
            </span>
          ) : (
            <span />
          )}

          <span className="text-[10px] font-medium text-tsl-grey/80">Sourced from ecosystem · illustrative image</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-medium tracking-[0.01em] text-tsl-blue transition-colors duration-300 group-hover:underline">
            Read the story
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

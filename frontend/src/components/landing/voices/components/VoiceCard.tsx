import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { Play, Quote } from "lucide-react";
import type { FounderDrop } from "@/types";

interface VoiceCardProps {
  drop: FounderDrop;
}

export default function VoiceCard({ drop }: VoiceCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-lens-navy-card p-6 transition-transform duration-500 hover:-translate-y-1">
      <Quote className="absolute right-5 top-5 h-8 w-8 text-white/[0.05] transition-colors group-hover:text-tsl-blue/15" />

      <div className="flex items-center gap-3">
        <div className="relative h-10 w-10 overflow-hidden rounded-full border border-white/10">
          <SafeImage unoptimized
            src={drop.avatarUrl}
            alt={drop.founderName}
            fill
            sizes="40px"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-tsl-white">{drop.founderName}</p>
          <p className="text-[10px] text-tsl-grey">
            {drop.founderRole} · {drop.startupName}
          </p>
        </div>
      </div>

      <blockquote className="mt-6 flex-1 font-inter text-lg font-medium leading-snug tracking-[-0.02em] text-tsl-white-soft/85">
        &ldquo;{drop.quote}&rdquo;
      </blockquote>

      <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
        <span className="text-[10px] uppercase tracking-[0.16em] text-tsl-blue">
          Founder drop{drop.duration ? ` · ${drop.duration}` : ""}
        </span>
        <Link
          href={`/founder-drops/${drop.slug}`}
          aria-label={`Listen to ${drop.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-tsl-white-soft/70 transition-colors hover:border-tsl-blue/40 hover:text-tsl-blue"
        >
          <Play className="ml-0.5 h-3 w-3 fill-current" />
        </Link>
      </div>
    </article>
  );
}

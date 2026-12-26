import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { Story } from "@/types";

interface StoryPanelProps {
  story?: Story;
}

export default function StoryPanel({ story }: StoryPanelProps) {
  if (!story) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center">
        <p className="font-inter text-sm text-tsl-grey">
          No stories published yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-tsl-surface">
        {story.coverImageUrl ? (
          <SafeImage unoptimized
            src={story.coverImageUrl}
            alt={story.title}
            fill
            sizes="(max-width: 1024px) 100vw, 720px"
            className="object-cover"
          />
        ) : null}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#090909] px-2.5 py-1 text-[9px] tracking-[0.01em] text-tsl-blue">
            Featured story
          </span>
          <span className="flex items-center gap-1 rounded-full bg-[#090909] px-2.5 py-1 text-[10px] text-white/60">
            <Clock className="h-3 w-3" />
            {story.readingTime} min read
          </span>
        </div>
      </div>

      <div>
        <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
          {story.author.name} · {story.category}
        </p>
        <h3 className="mt-2 font-inter text-2xl font-semibold leading-snug tracking-[-0.03em] text-tsl-white sm:text-3xl">
          {story.title}
        </h3>
        <p className="mt-3 line-clamp-2 font-inter text-sm leading-relaxed text-tsl-grey">
          {story.excerpt}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="relative h-10 w-10 overflow-hidden rounded-full bg-tsl-surface">
            <SafeImage unoptimized
              src={story.author.avatarUrl}
              alt={story.author.name}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-[12px] font-medium text-white/80">
              {story.author.name}
            </p>
            <p className="text-[10px] text-white/35">{story.author.role}</p>
          </div>
        </div>
        <Link
          href={`/stories/${story.slug}`}
          className="group inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.01em] text-tsl-blue hover:text-tsl-white"
        >
          Read the story
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
}

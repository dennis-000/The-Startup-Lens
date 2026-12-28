import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Story } from "@/types";
import { isOwnStory } from "@/lib/contentPriority";

interface StoryCardProps {
  story: Story;
  variant?: "standard" | "wide";
  priority?: boolean;
}

export default function StoryCard({
  story,
  variant = "standard",
  priority = false,
}: StoryCardProps) {
  if (variant === "wide") {
    return (
      <Link
        href={`/stories/${story.slug}`}
        className="group grid overflow-hidden rounded-[22px] bg-tsl-surface-elevated transition-transform duration-500 ease-out hover:-translate-y-1 md:grid-cols-12"
      >
        <div className="relative min-h-[260px] overflow-hidden bg-tsl-surface md:col-span-6 sm:min-h-[320px]">
          <SafeImage
            src={story.coverImageUrl}
            alt=""
            fill
            priority={priority}
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute left-4 top-4 rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-semibold tracking-[0.01em] text-[#12202F]">
            {story.category}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-8 p-6 md:col-span-6 sm:p-8 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.01em] text-tsl-grey">
              <span className="flex items-center gap-1.5 text-tsl-blue">
                <Clock className="h-3 w-3" />
                {story.readingTime} min read
              </span>
              <span className="text-tsl-grey/40">/</span>
              <span>{story.author.name}</span>
            </div>

            <h3 className="mt-4 font-display text-xl font-bold leading-[1.12] tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue sm:text-2xl lg:text-3xl">
              {story.title}
            </h3>

            <p className="mt-4 line-clamp-3 font-inter text-sm leading-relaxed text-tsl-white-soft/75 sm:text-base">
              {story.excerpt}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] tracking-[0.01em] text-tsl-grey">
              {story.author.role}
            </span>
            <span className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.01em] text-tsl-blue transition-colors group-hover:text-tsl-white">
              Read story
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/stories/${story.slug}`}
      className="group flex h-full flex-col justify-between overflow-hidden rounded-[22px] bg-tsl-surface-elevated transition-transform duration-500 ease-out hover:-translate-y-1"
    >
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <SafeImage
            src={story.coverImageUrl}
            alt=""
            fill
            priority={priority}
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute left-4 top-4 rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-semibold tracking-[0.01em] text-[#12202F]">
            {story.category}
          </span>
        </div>

        <div className="space-y-2.5 p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-[10px] tracking-[0.01em] text-tsl-grey">
            <Clock className="h-3 w-3 text-tsl-blue" />
            {story.readingTime} min read
          </div>

          <h3 className="font-display text-base font-bold leading-snug tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue sm:text-lg">
            {story.title}
          </h3>

          <p className="line-clamp-2 font-inter text-xs leading-relaxed text-tsl-white-soft/75 sm:text-sm">
            {story.excerpt}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
        <span className="truncate text-[10px] tracking-[0.01em] text-tsl-grey">
          {story.author.name}{isOwnStory(story) ? " · Startup Lens original" : " · Sourced from ecosystem"}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-medium tracking-[0.01em] text-tsl-blue transition-colors group-hover:text-tsl-white">
          Read
          <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

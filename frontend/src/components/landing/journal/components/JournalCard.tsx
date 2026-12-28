import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Story } from "@/types";

interface JournalCardProps {
  story: Story;
}

export default function JournalCard({ story }: JournalCardProps) {
  return (
    <Link href={`/stories/${story.slug}`} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
        <SafeImage unoptimized
          src={story.coverImageUrl}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#050505] px-2.5 py-1 text-[9px] tracking-[0.01em] text-white/70">
          {story.category}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-tsl-grey">
        <span className="tracking-[0.01em]">{story.category}</span>
        <span>·</span>
        <span>{story.readingTime} min read</span>
      </div>

      <h3 className="mt-2 font-inter text-base font-semibold sm:text-lg leading-snug tracking-[-0.03em] text-tsl-white transition-colors group-hover:text-tsl-blue">
        {story.title}
      </h3>

      <p className="mt-2 line-clamp-2 font-inter text-sm leading-relaxed text-tsl-grey">
        {story.excerpt}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-tsl-dark-grey/70 pt-3">
        <span className="text-[10px] text-tsl-grey/70">
          {story.author.name}
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 text-tsl-grey transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-tsl-blue" />
      </div>
    </Link>
  );
}

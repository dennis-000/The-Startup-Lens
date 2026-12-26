import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Story } from "@/types";
import Reveal from "@/components/shared/motion/Reveal";

interface FeaturedStoryProps {
  story: Story;
}

export default function FeaturedStory({ story }: FeaturedStoryProps) {

  return (
    <section className="relative py-16 sm:py-20">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <Reveal>
          <div className="mb-6 flex items-center justify-between text-[10px] tracking-[0.01em] text-tsl-grey">
            <span className="flex items-center gap-2">
              Featured
            </span>
            <span>Cover story / 01</span>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <Link
            href={`/stories/${story.slug}`}
            className="group grid overflow-hidden rounded-[32px] bg-tsl-surface-elevated lg:grid-cols-12"
          >
          <div className="relative min-h-[300px] overflow-hidden sm:min-h-[420px] lg:col-span-7">
            <SafeImage
              src={story.coverImageUrl}
              alt=""
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-semibold tracking-[0.01em] text-[#12202F]">
              {story.category} story
            </span>
          </div>

          <div className="flex flex-col justify-between gap-10 p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.01em] text-tsl-grey">
                <span className="flex items-center gap-1.5 text-tsl-blue">
                  <Clock className="h-3 w-3" />
                  {story.readingTime} min read
                </span>
                <span className="text-tsl-grey/40">/</span>
                <span>{story.author.name}</span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-bold leading-[1.08] tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue sm:text-3xl lg:text-4xl">
                {story.title}
              </h2>

              <p className="mt-5 font-inter text-sm leading-relaxed text-tsl-white-soft/75 sm:text-base">
                {story.excerpt}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 overflow-hidden rounded-full">
                  <SafeImage
                    src={story.author.avatarUrl}
                    alt=""
                    fill
                    unoptimized
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-tsl-white">
                    {story.author.name}
                  </p>
                  <p className="text-[10px] text-tsl-grey">
                    {story.author.role}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.01em] text-tsl-blue transition-colors group-hover:text-tsl-white">
                Read story
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

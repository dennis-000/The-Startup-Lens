import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Clock, Play } from "lucide-react";
import SectionHeading from "@/components/shared/section-heading/SectionHeading";
import type { FounderDrop } from "@/types";

const VISIBLE_DROPS = 3;
const ORDER_MIN_LENGTH = 2;

interface FounderDropsProps {
  drops: FounderDrop[];
}

export default function FounderDrops({ drops }: FounderDropsProps) {
  const displayDrops = drops.slice(0, VISIBLE_DROPS);

  if (displayDrops.length === 0) return null;

  return (
    <section className="relative bg-tsl-black-soft py-20 sm:py-24">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeading
          eyebrow="On camera"
          title="Founder drops."
          description="Two-minute lessons from founders who hit the wall and kept going."
          action={{ label: "Watch all drops", href: "/founder-drops" }}
        />

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {displayDrops.map((drop, index) => (
            <Link
              key={drop.id}
              href={`/founder-drops/${drop.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-tsl-surface transition-colors duration-300 hover:bg-tsl-surface-elevated"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-tsl-surface-elevated">
                <SafeImage
                  src={drop.videoThumbnailUrl}
                  alt={drop.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                <span className="absolute left-4 top-4 bg-tsl-blue px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-tsl-black">
                  Drop {String(index + 1).padStart(ORDER_MIN_LENGTH, "0")}
                </span>

                {drop.duration ? (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-tsl-black/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-tsl-white backdrop-blur-sm">
                    <Clock className="h-3 w-3 text-tsl-blue" />
                    {drop.duration}
                  </span>
                ) : null}

                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-tsl-black/75 text-tsl-blue backdrop-blur-sm transition-colors duration-300 group-hover:bg-tsl-blue group-hover:text-tsl-black">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="font-display text-xl font-bold uppercase leading-[1.1] tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue sm:text-2xl">
                  {drop.title}
                </h3>

                <p className="mt-4 line-clamp-3 font-inter text-sm leading-relaxed text-tsl-white-soft/75">
                  &ldquo;{drop.quote}&rdquo;
                </p>

                <div className="mt-auto flex items-center gap-3 pt-6">
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-tsl-surface-elevated">
                    <SafeImage
                      src={drop.avatarUrl}
                      alt={drop.founderName}
                      fill
                      unoptimized
                      sizes="36px"
                      className="object-cover object-[center_25%] grayscale"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-tsl-white">
                      {drop.founderName}
                    </p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-tsl-grey">
                      {drop.founderRole} / {drop.startupName}
                    </p>
                  </div>

                  <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-tsl-grey transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-tsl-blue" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

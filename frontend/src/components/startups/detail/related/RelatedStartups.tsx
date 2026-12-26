import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/shared/motion/Reveal";
import { getStageTone } from "@/components/startups/stages/model/stageTone";
import type { StartupProfile } from "@/components/startups/detail/model/startupProfile";

const RELATED_STAGGER_SECONDS = 0.06;
const RELATED_STAGGER_MAX_SECONDS = 0.18;

interface RelatedStartupsProps {
  startups: StartupProfile[];
}

export default function RelatedStartups({ startups }: RelatedStartupsProps) {
  if (startups.length === 0) return null;

  return (
    <section className="border-t border-tsl-dark-grey/60 pt-12">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 text-[10px] tracking-[0.01em] text-tsl-grey">
              Keep reading
            </p>
            <h2 className="mt-2 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
              More from the index
            </h2>
          </div>

          <Link
            href="/startups"
            className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.01em] text-tsl-blue transition-colors hover:text-tsl-white"
          >
            Explore all startups
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {startups.map((startup, index) => {
          const tone = getStageTone(startup.stage);

          return (
            <Reveal
              key={startup.slug}
              className="h-full"
              delay={Math.min(
                index * RELATED_STAGGER_SECONDS,
                RELATED_STAGGER_MAX_SECONDS
              )}
            >
              <Link
                href={`/startups/${startup.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-tsl-surface-elevated transition-colors duration-300 border border-tsl-surface-border/80 hover:border-tsl-blue/60 hover:shadow-[0_16px_40px_-18px_rgba(56,189,248,0.3)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-tsl-surface">
                  {startup.coverImageUrl ? (
                    <SafeImage
                      src={startup.coverImageUrl}
                      alt={startup.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : null}
                  <span className="absolute left-4 top-4 rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-semibold tracking-[0.01em] text-[#12202F]">
                    {startup.category}
                  </span>
                  <span
                    className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-medium tracking-[0.01em] ${tone.chip}`}
                  >
                    <span className={`h-1 w-1 rounded-full ${tone.dot}`} />
                    {startup.stage}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-bold leading-[1.05] tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue">
                      {startup.name}
                    </h3>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-tsl-white transition-colors duration-300 group-hover:bg-tsl-blue group-hover:text-tsl-black">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 font-inter text-sm leading-relaxed text-tsl-white-soft/80">
                    {startup.tagline}
                  </p>

                  <p className="mt-auto pt-4 text-[10px] tracking-[0.01em] text-tsl-grey">
                    {startup.city ? `${startup.city}, ` : ""}
                    {startup.country}
                  </p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

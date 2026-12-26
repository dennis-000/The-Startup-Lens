import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/shared/motion/Reveal";
import type { StartupFounder } from "@/components/startups/detail/model/startupProfile";

interface StartupFoundersProps {
  founders: StartupFounder[];
}

export default function StartupFounders({ founders }: StartupFoundersProps) {
  return (
    <Reveal>
      <section className="border-t border-tsl-dark-grey/60 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 text-[10px] tracking-[0.01em] text-tsl-grey">
              Founding team
            </p>
            <h2 className="mt-2 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
              The people behind it
            </h2>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {founders.map((founder) => {
            return (
              <div
                key={founder.name}
                className="flex items-center gap-4 rounded-[24px] bg-tsl-surface-elevated p-5"
              >
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-tsl-surface">
                  <SafeImage
                    src={founder.avatarUrl}
                    alt={founder.name}
                    fill
                    unoptimized
                    sizes="56px"
                    className="object-cover"
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-tsl-white">
                    {founder.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] tracking-[0.01em] text-tsl-blue">
                    {founder.role}
                  </p>
                  {founder.context && (
                    <p className="mt-1 truncate text-[10px] tracking-[0.01em] text-tsl-grey">
                      {founder.context}
                    </p>
                  )}
                </div>

                {founder.builderUsername && (
                  <Link
                    href={`/builders/${founder.builderUsername}`}
                    aria-label={`View ${founder.name}'s builder profile`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-tsl-white transition-colors hover:bg-tsl-blue hover:text-tsl-black"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </Reveal>
  );
}

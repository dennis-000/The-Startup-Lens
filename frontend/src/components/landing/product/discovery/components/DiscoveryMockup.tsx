import SafeImage from "@/components/shared/SafeImage";
import { ArrowUpRight, MapPin, Search, SlidersHorizontal } from "lucide-react";
import type { PublicStartup } from "@/lib/api/public";

interface DiscoveryMockupProps {
  startups?: PublicStartup[];
  totalBuilders?: number;
  totalHubs?: number;
}

export default function DiscoveryMockup({
  startups = [],
  totalBuilders = 0,
  totalHubs = 0,
}: DiscoveryMockupProps) {
  const visibleStartups = startups.slice(0, 3);
  const filterLabels = Array.from(
    new Set([
      ...startups.flatMap((startup) => (startup.city ? [startup.city] : [])),
      ...startups.map((startup) => startup.stage),
      ...startups.map((startup) => startup.category),
    ])
  ).slice(0, 4);

  return (
    <div aria-hidden="true">
      <div className="flex items-center gap-2">
        <div className="flex h-11 flex-1 items-center gap-2.5 rounded-full bg-white/[0.04] px-4 text-[12px] text-white/35">
          <Search className="h-3.5 w-3.5 text-tsl-blue" />
          Search builders, startups, cities...
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.04]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-white/45" />
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {filterLabels.map((label, index) => (
          <span
            key={label}
            className={`rounded-full px-3 py-1.5 text-[10px] ${
              index === 0
                ? "bg-tsl-blue font-medium text-black"
                : "bg-white/[0.04] text-white/45"
            }`}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between text-[9px] uppercase tracking-[0.16em] text-white/25">
        <span>Results</span>
        <span>
          {visibleStartups.length} of {startups.length}
        </span>
      </div>

      <div className="mt-1 divide-y divide-white/[0.06]">
        {visibleStartups.map((startup) => {
          const image = startup.logoUrl || startup.coverImageUrl;
          return (
            <div key={startup.id} className="flex items-center gap-3 py-3.5">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white/[0.06]">
                {image ? (
                  <SafeImage unoptimized
                    src={image}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[12px] font-medium text-white/80">
                    {startup.name}
                  </p>
                  <span className="rounded-full bg-tsl-blue/[0.08] px-1.5 py-0.5 text-[7px] uppercase text-tsl-blue">
                    {startup.stage}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[10px] text-white/35">
                  {startup.tagline}
                </p>
              </div>
              {startup.city ? (
                <div className="hidden items-center gap-1 text-[9px] text-white/30 sm:flex">
                  <MapPin className="h-2.5 w-2.5" />
                  {startup.city}
                </div>
              ) : null}
              <ArrowUpRight className="h-3 w-3 shrink-0 text-white/25" />
            </div>
          );
        })}
        {visibleStartups.length === 0 && (
          <p className="py-6 text-center text-[10px] text-white/30">
            No startups in the index yet.
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[9px] text-white/30">
          {totalHubs} hubs · {startups.length} startups · {totalBuilders}{" "}
          builders
        </span>
        <span className="flex items-center gap-1 text-[9px] text-tsl-blue">
          See all results
          <ArrowUpRight className="h-2.5 w-2.5" />
        </span>
      </div>
    </div>
  );
}

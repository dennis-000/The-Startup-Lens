import SafeImage from "@/components/shared/SafeImage";
import { ArrowUpRight, MapPin, Plus } from "lucide-react";
import type { Builder, JourneyEntry } from "@/types";

const PROFILE_TABS = ["Build log", "Story", "Drops"];

interface BuilderProfileMockupProps {
  builder?: Builder;
  journeys?: JourneyEntry[];
}

export default function BuilderProfileMockup({
  builder,
  journeys = [],
}: BuilderProfileMockupProps) {
  if (!builder) {
    return (
      <div
        aria-hidden="true"
        className="flex min-h-[320px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-[11px] text-white/35"
      >
        Builder profiles appear here once builders join.
      </div>
    );
  }

  const stats = [
    { value: String(journeys.length), label: "milestones" },
    { value: String(builder.skills.length), label: "domains" },
    { value: builder.stage.toUpperCase(), label: "stage" },
  ];
  const timeline = journeys.slice(0, 3);

  return (
    <div aria-hidden="true">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-tsl-surface">
            <SafeImage unoptimized
              src={builder.avatarUrl}
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="font-inter text-xl font-semibold tracking-[-0.02em] text-white">
              {builder.displayName}
            </p>
            <p className="text-[11px] text-white/40">
              {builder.role} · {builder.startupName}
            </p>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-white/30">
              <MapPin className="h-2.5 w-2.5 text-tsl-blue" />
              {builder.city ? `${builder.city}, ` : ""}
              {builder.country}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-medium text-black">
          <Plus className="h-3 w-3" />
          Follow
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="font-display text-2xl font-semibold tracking-tight text-white">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.16em] text-white/35">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-6 text-[11px]">
        {PROFILE_TABS.map((tab, index) => (
          <span
            key={tab}
            className={
              index === 0 ? "font-medium text-tsl-blue" : "text-white/35"
            }
          >
            {tab}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-1 text-[10px] text-white/30">
          View public profile
          <ArrowUpRight className="h-2.5 w-2.5" />
        </span>
      </div>

      <div className="mt-5 space-y-5">
        {timeline.length > 0 ? (
          timeline.map((entry) => (
            <div key={entry.id} className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tsl-blue/70" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-white/75">
                  {entry.title}
                </p>
                <p className="mt-0.5 text-[10px] text-white/35">
                  {entry.description}
                </p>
              </div>
              <span className="ml-auto shrink-0 text-[9px] text-white/25">
                {entry.date}
              </span>
            </div>
          ))
        ) : (
          <p className="text-[11px] text-white/30">
            No build logs published yet.
          </p>
        )}
      </div>
    </div>
  );
}

import { Play, Search } from "lucide-react";
import type { InsideFeatureVisual } from "@/components/landing/inside/data/features";
import {
  MINI_WAVEFORM_HEIGHTS,
  MINI_WAVEFORM_PLAYED_BARS,
  MINI_WAVE_DELAY_CYCLE,
  MINI_WAVE_DELAY_STEP_SECONDS,
  MINI_WAVE_DURATION_SECONDS,
} from "@/components/landing/inside/data/visuals";

export interface FeatureVisualData {
  logSteps?: { id: string; title: string; date: string }[];
  drop?: { title: string; founderName: string; duration?: string };
  startupRows?: { id: string; name: string; meta: string; stage: string }[];
  totalStartups?: number;
  builderSkills?: string[];
  discoveryChips?: string[];
  discoveryRows?: { id: string; name: string; meta: string }[];
}

interface FeatureVisualProps {
  visual: InsideFeatureVisual;
  accent: string;
  data?: FeatureVisualData;
}

export default function FeatureVisual({
  visual,
  accent,
  data = {},
}: FeatureVisualProps) {
  if (visual === "story") {
    return (
      <div className="w-full max-w-[230px] -rotate-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition-transform duration-500 group-hover:rotate-0">
        <div
          className="relative h-24 overflow-hidden rounded-xl border"
          style={{
            backgroundColor: `${accent}14`,
            borderColor: `${accent}30`,
          }}
        >
          <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-[#0B0B0B] px-1.5 py-0.5 text-[7px] uppercase tracking-[0.16em] text-white/60">
            Story
          </span>
        </div>
        <div className="mt-3 h-2 w-4/5 rounded-full bg-white/25" />
        <div className="mt-2 h-2 w-full rounded-full bg-white/10" />
        <div className="mt-2 h-2 w-2/3 rounded-full bg-white/10" />
        <div className="mt-3 flex items-center gap-2">
          <div className="h-4 w-4 rounded-full bg-white/20" />
          <div className="h-1.5 w-16 rounded-full bg-white/10" />
        </div>
      </div>
    );
  }

  if (visual === "log") {
    const logSteps = data.logSteps ?? [];

    return (
      <div className="w-full max-w-[220px] rounded-2xl border border-white/10 bg-black/30 p-4">
        <div className="flex items-center justify-between">
          <span className="text-[8px] uppercase tracking-[0.16em] text-white/40">
            Build log
          </span>
          <span className="text-[8px] text-white/25">
            {logSteps.length} entries
          </span>
        </div>
        {logSteps.length === 0 ? (
          <p className="mt-4 text-[9px] text-white/35">
            No build log entries yet.
          </p>
        ) : (
          <div className="mt-3">
            {logSteps.map((step, index) => {
              const isLast = index === logSteps.length - 1;

              return (
                <div key={step.id} className="relative flex gap-2.5 pb-3 last:pb-0">
                  <span
                    className="mt-0.5 h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: isLast ? accent : "rgba(255,255,255,0.2)",
                    }}
                  />
                  {!isLast && (
                    <span className="absolute left-[3px] top-2.5 h-full w-px bg-white/10" />
                  )}
                  <div>
                    <p className="text-[9px] text-white/70">{step.title}</p>
                    <p className="mt-1 text-[7px] uppercase tracking-[0.12em] text-white/30">
                      {step.date}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (visual === "drop") {
    return (
      <div className="w-full max-w-[230px] rounded-2xl border border-white/10 bg-black/30 p-4">
        {data.drop ? (
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-black"
              style={{ backgroundColor: accent }}
            >
              <Play className="ml-0.5 h-3 w-3 fill-current" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[9px] text-white/70">{data.drop.title}</p>
              <p className="truncate text-[8px] text-white/30">
                {data.drop.founderName}{data.drop.duration ? ` · ${data.drop.duration}` : ""}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-[9px] text-white/35">No founder drops yet.</p>
        )}
        <div className="mt-4 flex h-14 items-center gap-[2px]">
          {MINI_WAVEFORM_HEIGHTS.map((height, index) => (
            <span
              key={index}
              className="lens-wave-bar w-full rounded-full"
              style={
                {
                  height: `${height}%`,
                  backgroundColor:
                    index < MINI_WAVEFORM_PLAYED_BARS
                      ? accent
                      : "rgba(255,255,255,0.14)",
                  "--lens-wave-delay": `${
                    (index % MINI_WAVE_DELAY_CYCLE) * MINI_WAVE_DELAY_STEP_SECONDS
                  }s`,
                  "--lens-wave-duration": `${MINI_WAVE_DURATION_SECONDS}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    );
  }

  if (visual === "index") {
    const startupRows = data.startupRows ?? [];

    return (
      <div className="w-full max-w-[230px] rounded-2xl border border-white/10 bg-black/30 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[8px] uppercase tracking-[0.16em] text-white/40">
            Startup index
          </span>
          <span className="text-[8px] text-white/25">
            {data.totalStartups ?? 0}
          </span>
        </div>
        {startupRows.length === 0 ? (
          <p className="mt-4 text-[9px] text-white/35">
            No startups in the index yet.
          </p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {startupRows.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-2 py-1.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-[9px] text-white/70">{row.name}</p>
                  <p className="truncate text-[7px] text-white/30">{row.meta}</p>
                </div>
                <span
                  className="ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[7px]"
                  style={{ color: accent, backgroundColor: `${accent}18` }}
                >
                  {row.stage}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (visual === "builders") {
    const skills = data.builderSkills ?? [];

    return (
      <div className="w-full max-w-[230px] rounded-2xl border border-white/10 bg-black/30 p-4">
        <div className="flex -space-x-2">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-8 w-8 rounded-full border-2 border-[#0B0B0B]"
              style={{
                backgroundColor:
                  index === 0 ? accent : "rgba(255,255,255,0.12)",
              }}
            />
          ))}
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-2/3 rounded-full bg-white/20" />
          <div className="h-1.5 w-1/2 rounded-full bg-white/10" />
        </div>
        {skills.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[8px] text-white/50"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  const discoveryRows = data.discoveryRows ?? [];

  return (
    <div className="w-full max-w-[230px] rounded-2xl border border-white/10 bg-black/30 p-3.5">
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2">
        <Search className="h-3 w-3" style={{ color: accent }} />
        <span className="text-[8px] text-white/40">
          Find a builder, startup, or city
        </span>
      </div>
      {(data.discoveryChips ?? []).length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(data.discoveryChips ?? []).map((chip) => (
            <span
              key={chip}
              className="rounded-full px-2 py-0.5 text-[8px]"
              style={{ color: accent, backgroundColor: `${accent}15` }}
            >
              {chip}
            </span>
          ))}
        </div>
      )}
      {discoveryRows.length === 0 ? (
        <p className="mt-4 text-[9px] text-white/35">
          No results in the index yet.
        </p>
      ) : (
        <div className="mt-3 space-y-1.5">
          {discoveryRows.map((row) => (
            <div
              key={row.id}
              className="flex items-center gap-2 rounded-lg border border-white/5 px-2 py-1.5"
            >
              <span
                className="h-4 w-4 rounded-md"
                style={{ backgroundColor: `${accent}30` }}
              />
              <div className="min-w-0">
                <p className="truncate text-[8px] text-white/65">{row.name}</p>
                <p className="truncate text-[7px] text-white/30">{row.meta}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

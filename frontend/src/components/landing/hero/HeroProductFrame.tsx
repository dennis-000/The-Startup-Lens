"use client";

import SafeImage from "@/components/shared/SafeImage";
import { useMemo, useRef } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  Mic,
  Rocket,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import type { Builder, FounderDrop, Story } from "@/types";
import type { PublicStartup } from "@/lib/api/public";
import CommandPalette from "@/components/landing/hero/command/components/CommandPalette";
import { useCommandPalette } from "@/components/landing/hero/command/state/useCommandPalette";
import { buildCommandItems } from "@/components/landing/hero/command/data/search-index";

const SIDEBAR_ITEMS = [
  { label: "Discover", icon: Compass, active: true },
  { label: "Stories", icon: BookOpen, active: false },
  { label: "Builders", icon: Users, active: false },
  { label: "Startups", icon: Rocket, active: false },
  { label: "Drops", icon: Mic, active: false },
];

const WEEKLY_BUILD_LOG_BARS = [35, 55, 40, 70, 52, 85, 64];

interface HeroProductFrameProps {
  builders: Builder[];
  startups: PublicStartup[];
  stories: Story[];
  drops: FounderDrop[];
}

export default function HeroProductFrame({
  builders,
  startups,
  stories,
  drops,
}: HeroProductFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const commandItems = useMemo(
    () => buildCommandItems({ builders, startups, stories, drops }),
    [builders, startups, stories, drops]
  );
  const palette = useCommandPalette(frameRef, commandItems);

  const story = stories.find((item) => item.featured) ?? stories[0];
  const builder = builders.find((item) => item.featured) ?? builders[0];
  const previewStartups = startups.slice(0, 2);
  const drop = drops[0];
  const radarBuilders = builders
    .filter((item) => item.id !== builder?.id)
    .slice(0, 3);
  const todaySignals = startups.slice(0, 3).map(
    (startup) => `${startup.name} · ${startup.stage}`
  );
  const hubCount = new Set([
    ...builders.flatMap((item) => (item.city ? [item.city] : [])),
    ...startups.flatMap((item) => (item.city ? [item.city] : [])),
  ]).size;
  const profileCount = builders.length + startups.length;

  return (
    <div
      ref={frameRef}
      className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-[28px] bg-[#0A0A0A]">
        <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-5 sm:px-6">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-sm font-semibold tracking-tight text-tsl-white">
              The Lens
            </span>
            <span className="text-[10px] text-white/30">/ discover</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={palette.open}
              title="Search the Lens (Ctrl+K or Cmd+K)"
              className="flex h-8 items-center gap-2 rounded-full bg-white/[0.04] px-3 text-[11px] text-white/35 transition-colors hover:text-white/70"
            >
              <Search className="h-3 w-3" />
              <span className="hidden sm:inline">Search the Lens</span>
              <kbd className="rounded bg-white/[0.05] px-1 text-[9px] text-white/40">
                ⌘K
              </kbd>
            </button>
            <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-tsl-blue">
              Live
            </span>
            {builder ? (
              <div className="relative h-7 w-7 overflow-hidden rounded-full bg-tsl-surface">
                <SafeImage unoptimized
                  src={builder.avatarUrl}
                  alt=""
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              </div>
            ) : (
              <span className="h-7 w-7 rounded-full bg-white/[0.06]" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[168px_1fr] xl:grid-cols-[168px_1fr_232px]">
          <aside className="hidden px-5 pt-4 md:block">
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/25">
              Workspace
            </div>
            <div className="mt-3 space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] ${
                      item.active
                        ? "bg-white/[0.06] text-white"
                        : "text-white/40"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        item.active ? "text-tsl-blue" : ""
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl bg-white/[0.03] p-4">
              <p className="text-[10px] uppercase tracking-[0.16em] text-white/30">
                In the index
              </p>
              <p className="mt-1.5 text-lg font-semibold tracking-tight text-white">
                {profileCount}
              </p>
              <p className="text-[10px] text-white/35">live profiles</p>
              <div className="mt-3 flex items-end gap-1">
                {WEEKLY_BUILD_LOG_BARS.map((height, index) => (
                  <span
                    key={index}
                    className="w-full rounded-sm bg-tsl-blue/40"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>
          </aside>

          <div className="min-w-0 px-5 pb-5 pt-4 sm:px-6">
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/30">
              Discover
            </p>
            <h3 className="mt-1 font-inter text-lg font-semibold tracking-[-0.03em] text-white">
              What&apos;s being built next
            </h3>

            <div className="mt-4 grid gap-5 sm:grid-cols-[1.5fr_1fr]">
              <div>
                {story ? (
                  <>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white/[0.04]">
                      {story.coverImageUrl ? (
                        <SafeImage unoptimized
                          src={story.coverImageUrl}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 100vw, 420px"
                          className="object-cover"
                        />
                      ) : null}
                      <span className="absolute left-3 top-3 rounded-full bg-[#0A0A0A] px-2 py-0.5 text-[9px] uppercase tracking-[0.16em] text-tsl-blue">
                        Featured story
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 font-inter text-sm font-semibold leading-snug text-white sm:text-base">
                      {story.title}
                    </p>
                    <span className="mt-1.5 flex items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-white/40">
                      <Clock className="h-2.5 w-2.5" />
                      {story.readingTime} min read
                    </span>
                  </>
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-white/[0.04] text-[10px] uppercase tracking-[0.16em] text-white/30">
                    No stories published yet
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-[0.16em] text-white/30">
                      On the radar
                    </span>
                    <TrendingUp className="h-3 w-3 text-tsl-blue" />
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {previewStartups.map((startup) => {
                      const startupImage =
                        startup.logoUrl || startup.coverImageUrl;
                      return (
                        <div
                          key={startup.id}
                          className="flex items-center gap-2.5"
                        >
                          <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-white/[0.06]">
                            {startupImage ? (
                              <SafeImage unoptimized
                                src={startupImage}
                                alt=""
                                fill
                                sizes="28px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-medium text-white/85">
                              {startup.name}
                            </p>
                            <p className="truncate text-[9px] text-white/35">
                              {startup.category}
                              {startup.city ? ` · ${startup.city}` : ""}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {previewStartups.length === 0 && (
                      <p className="text-[10px] text-white/35">
                        No startups in the index yet.
                      </p>
                    )}
                  </div>
                </div>

                {drop ? (
                  <div className="rounded-2xl bg-tsl-blue/[0.06] p-4">
                    <span className="text-[9px] uppercase tracking-[0.16em] text-tsl-blue">
                      Founder drop
                    </span>
                    <p className="mt-2 line-clamp-3 font-inter text-[11px] leading-relaxed text-white/70">
                      &ldquo;{drop.quote}&rdquo;
                    </p>
                    <p className="mt-2 text-[9px] text-white/30">
                      {drop.founderName}{drop.duration ? ` · ${drop.duration}` : ""}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            {todaySignals.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[9px] uppercase tracking-[0.16em] text-white/25">
                  Live
                </span>
                {todaySignals.map((signal) => (
                  <span
                    key={signal}
                    className="rounded-full bg-white/[0.03] px-2.5 py-1 text-[9px] text-white/45"
                  >
                    {signal}
                  </span>
                ))}
              </div>
            )}
          </div>

          <aside className="hidden px-5 pb-5 pt-4 xl:block">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/25">
                Builders to watch
              </span>
              <span className="h-1 w-1 rounded-full bg-tsl-blue" />
            </div>
            <div className="mt-4 space-y-3">
              {radarBuilders.map((radarBuilder) => (
                <div
                  key={radarBuilder.id}
                  className="flex items-center gap-2.5"
                >
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-white/[0.06]">
                    <SafeImage unoptimized
                      src={radarBuilder.avatarUrl}
                      alt=""
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium text-white/80">
                      {radarBuilder.displayName}
                    </p>
                    <p className="truncate text-[9px] text-white/35">
                      {radarBuilder.role}
                    </p>
                  </div>
                  <span className="ml-auto text-[8px] uppercase text-tsl-blue/80">
                    {radarBuilder.stage}
                  </span>
                </div>
              ))}
              {radarBuilders.length === 0 && (
                <p className="text-[10px] text-white/35">
                  The builder directory is still growing.
                </p>
              )}
            </div>

            <div className="mt-6 rounded-2xl bg-white/[0.03] p-4">
              <p className="text-[10px] text-white/35">Builder signal</p>
              <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-white">
                {builders.length}
              </p>
              <p className="text-[10px] text-white/35">builders on the lens</p>
              <div className="mt-3 flex items-center gap-1.5 text-[9px] text-tsl-blue">
                <span className="h-1 w-1 rounded-full bg-tsl-blue" />
                Live across {hubCount} {hubCount === 1 ? "hub" : "hubs"}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2.5 text-[10px] font-medium text-black">
              Create your profile
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </aside>
        </div>

        <CommandPalette
          isOpen={palette.isOpen}
          query={palette.query}
          results={palette.results}
          activeIndex={palette.activeIndex}
          onQueryChange={palette.updateQuery}
          onClose={palette.close}
          onSelect={palette.selectResult}
          onHighlight={palette.setActiveIndex}
        />
      </div>

      <p className="mt-5 text-center text-[10px] uppercase tracking-[0.22em] text-white/30">
        Press <span className="text-tsl-blue">⌘ K</span> to search the lens
      </p>
    </div>
  );
}

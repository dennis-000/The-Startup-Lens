"use client";

import { useMemo } from "react";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Heart, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicStartup } from "@/lib/api/public";
import StartupCard from "@/components/startups/cards/StartupCard";
import StartupFilterBar from "@/components/startups/directory/filters/StartupFilterBar";
import useStartupFilters from "@/components/startups/directory/model/useStartupFilters";
import {
  filterStartups,
  type StartupFilterState,
} from "@/components/startups/directory/model/filterStartups";

const FILTER_OFFSET_PX = 14;
const FILTER_TRANSITION_SECONDS = 0.28;
const CARD_STAGGER_SECONDS = 0.03;
const CARD_STAGGER_MAX_SECONDS = 0.18;
const EASE = [0.16, 1, 0.3, 1] as const;

interface StartupDirectoryProps {
  startups: PublicStartup[];
  initialFilters: StartupFilterState;
}

export default function StartupDirectory({
  startups,
  initialFilters,
}: StartupDirectoryProps) {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedCountry,
    setSelectedCountry,
    selectedStage,
    setSelectedStage,
    hasFilters,
    resetFilters,
  } = useStartupFilters(initialFilters);

  const countries = useMemo(
    () => Array.from(new Set(startups.map((startup) => startup.country))).sort(),
    [startups]
  );

  const filteredStartups = useMemo(
    () =>
      filterStartups(startups, {
        query: searchQuery,
        category: selectedCategory,
        country: selectedCountry,
        stage: selectedStage,
      }),
    [
      startups,
      searchQuery,
      selectedCategory,
      selectedCountry,
      selectedStage,
    ]
  );

  const spotlight = !hasFilters ? filteredStartups[0] : undefined;
  const gridStartups = spotlight
    ? filteredStartups.slice(1)
    : filteredStartups;

  return (
    <section
      id="directory"
      className="relative scroll-mt-24 pb-24 pt-16 sm:pb-32 sm:pt-20"
    >
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="border-b border-tsl-dark-grey/60 pb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-3 text-[10px] tracking-[0.01em] text-tsl-grey">
                Directory
              </p>
              <h2 className="mt-2 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
                All startups &amp; stories
              </h2>
            </div>
            <p className="rounded-full border border-tsl-surface-border bg-tsl-surface-elevated px-3.5 py-1.5 font-sans text-[10px] font-semibold tracking-[0.01em] text-tsl-blue">
              {filteredStartups.length}{" "}
              {filteredStartups.length === 1 ? "venture" : "ventures"}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <StartupFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            category={selectedCategory}
            onCategoryChange={setSelectedCategory}
            country={selectedCountry}
            onCountryChange={setSelectedCountry}
            countries={countries}
            stage={selectedStage}
            onStageChange={setSelectedStage}
            resultCount={filteredStartups.length}
            totalCount={startups.length}
            hasFilters={hasFilters}
            onReset={resetFilters}
          />
        </div>

        {spotlight && (
          <Link
            href={`/startups/${spotlight.slug}`}
            className="group mt-10 grid overflow-hidden rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated transition-all duration-300 hover:border-tsl-blue hover:shadow-[0_20px_50px_-20px_rgba(56,189,248,0.35)] lg:grid-cols-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-tsl-surface lg:col-span-5 lg:aspect-auto lg:min-h-[320px]">
              {spotlight.coverImageUrl ? (
                <SafeImage
                  src={spotlight.coverImageUrl}
                  alt={spotlight.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : null}
              <span className="absolute left-4 top-4 rounded-full bg-tsl-blue px-3 py-1 font-sans text-[10px] font-bold tracking-[0.01em] text-tsl-black">
                Spotlight &middot; {spotlight.category}
              </span>
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
              <div>
                <span className="font-sans text-xs tracking-[0.01em] text-tsl-blue">
                  {spotlight.stage}
                </span>
                <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-tsl-white transition-colors group-hover:text-tsl-blue sm:text-4xl">
                  {spotlight.name}
                </h3>
                <p className="mt-3 font-inter text-base leading-relaxed text-tsl-white-soft">
                  {spotlight.tagline}
                </p>
                <p className="mt-4 line-clamp-2 border-l-2 border-tsl-blue pl-4 font-inter text-sm italic text-tsl-grey">
                  &ldquo;{spotlight.description}&rdquo;
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-tsl-surface-border pt-6">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-xs text-tsl-grey">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-tsl-blue" />
                    {spotlight.city ? `${spotlight.city}, ` : ""}{spotlight.country}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-tsl-blue" />
                    {spotlight.cheersCount ?? 0} cheers
                  </span>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full bg-tsl-blue px-5 py-2.5 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity group-hover:opacity-90">
                  <span>Read the story</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredStartups.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: FILTER_OFFSET_PX }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -FILTER_OFFSET_PX }}
                transition={{ duration: FILTER_TRANSITION_SECONDS, ease: EASE }}
                className="col-span-full rounded-[28px] bg-tsl-surface-elevated p-10 text-center sm:p-14"
              >
                <p className="font-display text-xl font-bold text-tsl-white">
                  No startups match those filters
                </p>
                <p className="mt-2 font-inter text-sm text-tsl-grey">
                  Try another city, stage, or a broader search.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex min-h-11 items-center rounded-full bg-tsl-blue px-5 py-2.5 font-display text-[11px] font-bold tracking-[0.01em] text-tsl-black transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
                >
                  Reset all filters
                </button>
              </motion.div>
            ) : (
              gridStartups.map((startup, index) => (
                <motion.div
                  key={startup.id}
                  layout
                  initial={{ opacity: 0, y: FILTER_OFFSET_PX }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{
                    duration: FILTER_TRANSITION_SECONDS,
                    delay: Math.min(
                      index * CARD_STAGGER_SECONDS,
                      CARD_STAGGER_MAX_SECONDS
                    ),
                    ease: EASE,
                  }}
                  className="h-full"
                >
                  <StartupCard
                    startup={startup}
                    index={spotlight ? index + 1 : index}
                    priority={index < 2}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

"use client";

import { SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { useSiteSection } from "@/lib/content/useSiteSection";

import SafeImage from "@/components/shared/SafeImage";
import { motion } from "framer-motion";
import type { PublicStartup } from "@/lib/api/public";

// Illustrative Unsplash photo (Unsplash License) of African builders pair-programming;
// replace with an own shoot photo when available.
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1920";
const ENTRANCE_DURATION_SECONDS = 0.8;
const ENTRANCE_OFFSET_PX = 20;
const COPY_DELAY_SECONDS = 0.12;
const DETAIL_DELAY_SECONDS = 0.2;
const STATS_DELAY_OFFSET_SECONDS = 0.06;
const EASE = [0.16, 1, 0.3, 1] as const;

interface StartupsMastheadProps {
  startups: PublicStartup[];
}

export default function StartupsMasthead({
  startups,
}: StartupsMastheadProps) {
  const content = useSiteSection("startups.masthead", SECTION_DEFAULTS["startups.masthead"]);
  if (!content.visible) return null;
  const cities = Array.from(
    new Set(startups.map((startup) => startup.city).filter(Boolean))
  );
  const countries = Array.from(
    new Set(startups.map((startup) => startup.country))
  );

  return (
    <section className="relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div className="lens-fade-y absolute inset-0">
        <SafeImage
          src={HERO_IMAGE}
          alt="Illustrative photo of African builders pair-programming on a laptop"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F18]/90 via-[#0A0F18]/55 to-[#0A0F18]/35" />
      </div>

      <div className="relative mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="lens-eyebrow">
            {content.eyebrow}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="lens-chip">Vol. 01</span>
            <span className="lens-chip">{new Date().getFullYear()}</span>
            {startups.length > 0 ? <span className="lens-chip">{startups.length} ventures</span> : null}
          </div>
        </div>

        <motion.h1
          className="mt-10 max-w-5xl font-inter text-[clamp(2.8rem,7.4vw,6.6rem)] font-semibold leading-[1.08] tracking-[-0.06em] text-tsl-white"
          initial={{ opacity: 0, y: ENTRANCE_OFFSET_PX }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: ENTRANCE_DURATION_SECONDS, ease: EASE }}
        >
          {content.headlineLead}
          <br />
          <span className="lens-serif">{content.headlineHighlight}</span>
        </motion.h1>

        <motion.p
          className="mt-8 max-w-xl font-inter text-base leading-relaxed text-tsl-white-soft/75 sm:text-lg"
          initial={{ opacity: 0, y: ENTRANCE_OFFSET_PX }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: ENTRANCE_DURATION_SECONDS,
            delay: COPY_DELAY_SECONDS,
            ease: EASE,
          }}
        >
          {content.description}
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: ENTRANCE_DURATION_SECONDS,
            delay: DETAIL_DELAY_SECONDS,
          }}
        >
          {cities.map((city) => (
            <span key={city} className="lens-chip">
              {city}
            </span>
          ))}
        </motion.div>

        <motion.dl
          className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3"
          initial={{ opacity: 0, y: ENTRANCE_OFFSET_PX }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: ENTRANCE_DURATION_SECONDS,
            delay: DETAIL_DELAY_SECONDS + STATS_DELAY_OFFSET_SECONDS,
            ease: EASE,
          }}
        >
          <div className="rounded-[1.75rem] border border-white/15 bg-white/[0.08] p-6 backdrop-blur sm:p-8">
            <dt className="font-sans text-sm font-medium text-white/70">
              Documented
            </dt>
            <dd className="mt-3 font-sans text-4xl font-semibold tracking-[-0.03em] text-white">
              {startups.length}
            </dd>
            <p className="lens-serif mt-1 text-lg text-sky-200">
              startups
            </p>
          </div>
          <div className="rounded-[1.75rem] border border-white/15 bg-white/[0.08] p-6 backdrop-blur sm:p-8">
            <dt className="font-sans text-sm font-medium text-white/70">
              On the ground
            </dt>
            <dd className="mt-3 font-sans text-4xl font-semibold tracking-[-0.03em] text-white">
              {cities.length}
            </dd>
            <p className="lens-serif mt-1 text-lg text-sky-200">
              cities
            </p>
          </div>
          <div className="rounded-[1.75rem] border border-white/15 bg-white/[0.08] p-6 backdrop-blur sm:p-8">
            <dt className="font-sans text-sm font-medium text-white/70">
              Across
            </dt>
            <dd className="mt-3 font-sans text-4xl font-semibold tracking-[-0.03em] text-white">
              {countries.length}
            </dd>
            <p className="lens-serif mt-1 text-lg text-sky-200">
              countries
            </p>
          </div>
        </motion.dl>
      </div>
    </section>
  );
}

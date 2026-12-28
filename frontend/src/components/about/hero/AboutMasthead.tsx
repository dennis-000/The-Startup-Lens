"use client";

import { SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { useSiteSection } from "@/lib/content/useSiteSection";

import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Compass, UserPlus } from "lucide-react";

const HERO_IMAGE = "/two-men-producing-radio-show-at-home.jpg"; // documentary/podcast production, matches what we do; replace with own shoot photo in admin era
const CITIES = ["Accra", "Ghana first", "Founding cohort"];

const ENTRANCE_DURATION_SECONDS = 0.8;
const ENTRANCE_OFFSET_PX = 20;
const COPY_DELAY_SECONDS = 0.12;
const CTA_DELAY_SECONDS = 0.2;
const META_DELAY_SECONDS = 0.28;
const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutMasthead() {
  const content = useSiteSection("about.masthead", SECTION_DEFAULTS["about.masthead"]);
  if (!content.visible) return null;
  return (
    <section className="relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div className="lens-fade-y absolute inset-0">
        <SafeImage
          src={HERO_IMAGE}
          alt="The Startup Lens recording a founder conversation"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F18]/90 via-[#0A0F18]/55 to-[#0A0F18]/35" />
      </div>

      <div className="relative mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <motion.div
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: ENTRANCE_DURATION_SECONDS, ease: EASE }}
        >
          <div className="lens-eyebrow">
            {content.eyebrow}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="lens-chip">Accra-based</span>
            <span className="lens-chip">Ghana first</span>
          </div>
        </motion.div>

        <motion.h1
          className="mt-10 max-w-5xl font-inter text-[clamp(3rem,8vw,7rem)] font-semibold leading-[1.08] tracking-[-0.06em] text-tsl-white"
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
          className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
          initial={{ opacity: 0, y: ENTRANCE_OFFSET_PX }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: ENTRANCE_DURATION_SECONDS,
            delay: CTA_DELAY_SECONDS,
            ease: EASE,
          }}
        >
          <Link
            href="/stories"
            className="lens-btn lens-btn-primary group w-full sm:w-auto"
          >
            <Compass className="h-4 w-4" />
            Explore stories
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <Link
            href="/signup"
            className="lens-btn lens-btn-secondary group w-full sm:w-auto"
          >
            <UserPlus className="h-4 w-4" />
            Join the Lens
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </motion.div>

        <motion.div
          className="mt-12 flex flex-wrap items-center gap-2 border-t border-white/15 pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: ENTRANCE_DURATION_SECONDS,
            delay: META_DELAY_SECONDS,
          }}
        >
          {CITIES.map((city) => (
            <span key={city} className="lens-chip">
              {city}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import { SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { useSiteSection } from "@/lib/content/useSiteSection";

import Image from "next/image";
import { motion } from "framer-motion";

const CATEGORY_WORDS = ["Founder", "Startup", "Insight", "Ecosystem"];
const ENTRANCE_DURATION_SECONDS = 0.8;
const ENTRANCE_OFFSET_PX = 20;
const COPY_DELAY_SECONDS = 0.12;
const DETAIL_DELAY_SECONDS = 0.2;
const IMAGE_DELAY_SECONDS = 0.28;
const IMAGE_RISE_PX = 24;
const EASE = [0.16, 1, 0.3, 1] as const;

export default function StoriesMasthead() {
  const content = useSiteSection("stories.masthead", SECTION_DEFAULTS["stories.masthead"]);
  if (!content.visible) return null;
  return (
    <section className="lens-panel-light relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="lens-eyebrow">
            {content.eyebrow}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="lens-chip">Vol. 01</span>
            <span className="lens-chip">{new Date().getFullYear()}</span>
          </div>
        </div>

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
          className="mt-10 flex flex-wrap items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: ENTRANCE_DURATION_SECONDS, delay: DETAIL_DELAY_SECONDS }}
        >
          {CATEGORY_WORDS.map((word) => (
            <span key={word} className="lens-chip">
              {word}
            </span>
          ))}
        </motion.div>

        <motion.div
          className="relative mt-12 aspect-[16/9] overflow-hidden rounded-[2rem] shadow-[0_28px_60px_-30px_rgba(2,20,38,0.55)] sm:aspect-[21/9]"
          initial={{ opacity: 0, y: IMAGE_RISE_PX }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: ENTRANCE_DURATION_SECONDS,
            delay: IMAGE_DELAY_SECONDS,
            ease: EASE,
          }}
        >
          <Image
            src="/images/dennis-interviewing-founder.svg"
            unoptimized
            alt="Dennis Opoku Asiedu interviewing a founder for The Startup Lens"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_42%]"
          />
          <span className="absolute bottom-4 left-4 inline-flex min-h-8 items-center rounded-full bg-[#0A0F18]/85 px-4 py-1.5 font-sans text-xs font-medium text-white backdrop-blur">
            Field notes from Ghana and beyond
          </span>
        </motion.div>
      </div>
    </section>
  );
}

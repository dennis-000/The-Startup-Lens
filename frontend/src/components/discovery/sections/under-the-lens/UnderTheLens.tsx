"use client";

import { useState } from "react";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import SectionHeading from "@/components/shared/section-heading/SectionHeading";
import type { Builder } from "@/types";

const ORDER_MIN_LENGTH = 2;
const PREVIEW_FADE_SECONDS = 0.24;

interface UnderTheLensProps {
  builders: Builder[];
}

export default function UnderTheLens({ builders }: UnderTheLensProps) {
  const [activeId, setActiveId] = useState(builders[0]?.id ?? "");

  if (builders.length === 0) return null;

  const active =
    builders.find((builder) => builder.id === activeId) ?? builders[0];
  const activeIndex = builders.findIndex(
    (builder) => builder.id === active.id
  );
  const activeOrder = String(activeIndex + 1).padStart(ORDER_MIN_LENGTH, "0");

  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeading
          eyebrow="Inspection"
          title="Under the lens."
          description="Builders worth a closer look. Hover or focus a name to see who is behind it."
          action={{ label: "View all builders", href: "/builders" }}
        />

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="divide-y divide-tsl-dark-grey/60 border-y border-tsl-dark-grey/60">
              {builders.map((builder, index) => {
                const isActive = builder.id === active.id;
                const order = String(index + 1).padStart(ORDER_MIN_LENGTH, "0");

                return (
                  <Link
                    key={builder.id}
                    href={`/builders/${builder.username}`}
                    onMouseEnter={() => setActiveId(builder.id)}
                    onFocus={() => setActiveId(builder.id)}
                    className={`group flex items-center gap-4 py-5 transition-colors duration-200 ${
                      isActive ? "bg-white/[0.03]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="w-7 shrink-0 font-mono text-[10px] font-semibold tracking-[0.16em] text-tsl-blue">
                      {order}
                    </span>

                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-tsl-surface lg:hidden">
                      <SafeImage
                        src={builder.avatarUrl}
                        alt={builder.displayName}
                        fill
                        unoptimized
                        sizes="44px"
                        className="object-cover object-[center_25%] grayscale"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-bold uppercase leading-[1.1] tracking-[-0.02em] text-tsl-white transition-colors duration-200 group-hover:text-tsl-blue sm:text-xl">
                        {builder.displayName}
                      </h3>
                      <p className="mt-1 text-[10px] uppercase leading-relaxed tracking-[0.14em] text-tsl-grey">
                        {builder.role}{" "}
                        <span className="text-tsl-grey/50">at</span>{" "}
                        <span className="text-tsl-blue">
                          {builder.startupName}
                        </span>
                      </p>
                    </div>

                    <span className="hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-tsl-grey sm:flex">
                      <MapPin className="h-3 w-3 text-tsl-blue" />
                      {builder.city ?? builder.country}
                    </span>

                    <ArrowUpRight className="h-4 w-4 shrink-0 text-tsl-grey transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-tsl-blue" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28 overflow-hidden rounded-[28px] bg-tsl-surface">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-tsl-surface-elevated">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: PREVIEW_FADE_SECONDS }}
                    className="absolute inset-0"
                  >
                    <SafeImage
                      src={active.avatarUrl}
                      alt={active.displayName}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-[center_25%] grayscale"
                    />
                  </motion.div>
                </AnimatePresence>

                <span className="absolute left-4 top-4 rounded-full bg-tsl-black/80 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-tsl-white backdrop-blur-sm">
                  Preview {activeOrder}
                </span>

                <span className="absolute right-4 top-4 rounded-full bg-tsl-blue px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-tsl-black">
                  {active.stage}
                </span>
              </div>

              <div className="p-6">
                <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-[-0.02em] text-tsl-white">
                  {active.displayName}
                </h3>
                <p className="mt-2 text-[10px] uppercase leading-relaxed tracking-[0.14em] text-tsl-grey">
                  {active.role}{" "}
                  <span className="text-tsl-grey/50">at</span>{" "}
                  <span className="text-tsl-blue">{active.startupName}</span>
                </p>

                <p className="mt-4 font-inter text-sm leading-relaxed text-tsl-white-soft/75">
                  {active.bio}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {active.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-tsl-grey"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/builders/${active.username}`}
                  className="group mt-6 inline-flex items-center gap-2 rounded-full bg-tsl-white px-5 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-tsl-black transition-colors duration-300 hover:bg-tsl-blue"
                >
                  Open profile
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

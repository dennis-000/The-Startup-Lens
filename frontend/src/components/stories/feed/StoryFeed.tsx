"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Story, StoryCategory } from "@/types";
import StoryCard from "@/components/stories/cards/StoryCard";
import {
  CATEGORY_TABS,
  type FilterCategory,
} from "@/components/stories/feed/data/categories";

interface StoryFeedProps {
  stories: Story[];
}

const ACTIVE_PILL_ID = "stories-active-filter";
const FILTER_TRANSITION_SECONDS = 0.28;
const FILTER_OFFSET_PX = 14;
const PILL_SPRING = { type: "spring", stiffness: 420, damping: 38 } as const;
const EASE = [0.16, 1, 0.3, 1] as const;

export default function StoryFeed({ stories }: StoryFeedProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");

  const filteredStories = useMemo(() => {
    if (activeCategory === "all") return stories;
    return stories.filter(
      (story) => story.category === (activeCategory as StoryCategory)
    );
  }, [stories, activeCategory]);

  return (
    <section className="relative pb-16 sm:pb-20">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="border-b border-tsl-dark-grey/60 pb-8">
          <nav
            aria-label="Story Categories"
            className="no-scrollbar -mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0"
          >
            <div className="flex w-max items-center gap-2">
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    aria-pressed={isActive}
                    className={`relative min-h-11 rounded-full px-4 py-2 text-[10px] font-medium tracking-[0.01em] transition-colors duration-200 ${
                      isActive
                        ? "text-tsl-black"
                        : "text-tsl-grey hover:bg-tsl-surface-elevated hover:text-tsl-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={ACTIVE_PILL_ID}
                        transition={PILL_SPRING}
                        className="absolute inset-0 rounded-full bg-tsl-blue"
                      />
                    )}
                    <span className="relative">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                Archive
              </p>
              <h2 className="mt-2 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
                Latest stories
              </h2>
            </div>
            <p aria-live="polite" className="text-[10px] tracking-[0.01em] text-tsl-grey">
              Showing {filteredStories.length}{" "}
              {filteredStories.length === 1 ? "story" : "stories"}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: FILTER_OFFSET_PX }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -FILTER_OFFSET_PX }}
              transition={{ duration: FILTER_TRANSITION_SECONDS, ease: EASE }}
            >
          {filteredStories.length === 0 ? (
            <div className="rounded-[28px] bg-tsl-surface-elevated p-10 text-center">
              <p className="font-display text-xl font-bold text-tsl-white">
                No stories in this category yet
              </p>
              <p className="mt-2 font-inter text-sm text-tsl-grey">
                Our founding-cohort stories are being published now — check back soon, or pitch yours.
              </p>
            </div>
          ) : activeCategory === "all" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredStories.map((story, index) => (
                <StoryCard key={story.id} story={story} priority={index < 2} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredStories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

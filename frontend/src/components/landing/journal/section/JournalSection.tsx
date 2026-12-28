import Link from "next/link";
import { resolveContent, SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { ArrowUpRight } from "lucide-react";
import SectionIntro from "@/components/landing/shared/SectionIntro";
import Reveal from "@/components/shared/motion/Reveal";
import JournalCard from "@/components/landing/journal/components/JournalCard";
import type { Story } from "@/types";

const CARD_STAGGER_SECONDS = 0.09;

interface JournalSectionProps {
  stories: Story[];
  content?: Record<string, unknown>;
}

export default function JournalSection({ stories, content: remote }: JournalSectionProps) {
  const content = resolveContent(SECTION_DEFAULTS["home.journal"], remote);
  if (!content.visible) return null;
  const latestStories = stories.slice(0, 4);

  return (
    <section className="lens-section-light relative bg-tsl-black-soft py-14 sm:py-20">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionIntro
            eyebrow={content.eyebrow}
            title={
              <>
                {content.headlineLead}
                <br />
                <span className="lens-serif">{content.headlineHighlight}</span>
              </>
            }
            description={content.description}
          />

          <Link
            href="/stories"
            className="group inline-flex shrink-0 items-center gap-2 text-xs font-medium tracking-[0.01em] text-tsl-grey transition-colors hover:text-tsl-white"
          >
            All stories
            <ArrowUpRight className="h-4 w-4 text-tsl-blue transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {latestStories.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {latestStories.map((story, index) => (
              <Reveal key={story.id} delay={index * CARD_STAGGER_SECONDS}>
                <JournalCard story={story} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-12 rounded-2xl border border-tsl-dark-grey/60 bg-tsl-surface p-10 text-center">
            <p className="font-inter text-sm text-tsl-grey">
              Founding-cohort stories are being published now.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

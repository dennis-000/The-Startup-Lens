import type { Metadata } from "next";
import { fetchPublicStories } from "@/lib/api/public";
import { ownStoriesFirst } from "@/lib/contentPriority";
import StoriesMasthead from "@/components/stories/hero/StoriesMasthead";
import FeaturedStory from "@/components/stories/featured/FeaturedStory";
import StoryFeed from "@/components/stories/feed/StoryFeed";
import StoriesCTA from "@/components/stories/cta/StoriesCTA";
import Link from "next/link";
import { ArrowUpRight, Clapperboard } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/stories" },
  title: "Stories from the Build | The Startup Lens",
  description:
    "The people, ideas, experiments and lessons behind Africa's emerging startups. Read authentic accounts of building early-stage companies across the continent.",
  openGraph: {
    title: "Stories from the Build | The Startup Lens",
    description:
      "The people, ideas, experiments and lessons behind Africa's emerging startups.",
    url: "/stories",
    siteName: "The Startup Lens",
    images: [
      {
        url: "/logos/TheStartUPLens-Logo-white.png",
        width: 1200,
        height: 630,
        alt: "The Startup Lens — Stories",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stories from the Build | The Startup Lens",
    description:
      "The people, ideas, experiments and lessons behind Africa's emerging startups.",
    images: ["/logos/TheStartUPLens-Logo-white.png"],
  },
};

export default async function StoriesListingPage() {
  const stories = ownStoriesFirst(await fetchPublicStories());
  const featuredStory =
    stories.find((story) => story.slug === "hardest-part-building-startup-as-student") ??
    stories.find((story) => story.featured) ?? stories[0];
  const latestStories = featuredStory
    ? stories.filter((story) => story.id !== featuredStory.id)
    : stories;

  return (
    <main className="lens-theme-dark min-h-screen bg-tsl-black text-tsl-white">
      <StoriesMasthead />
      <div className="lens-section-light">
        <section aria-labelledby="stories-vs-drops" className="mx-auto w-full max-w-container px-6 pt-10 sm:px-10 lg:px-16 xl:px-20">
          <div className="flex flex-col gap-5 rounded-[2rem] border border-sky-300/25 bg-[#0D1A2E] p-6 text-white sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-300">
                <Clapperboard className="h-4 w-4" aria-hidden="true" /> Stories vs Founder Drops
              </p>
              <h2 id="stories-vs-drops" className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                Stories are the full read. Founder Drops are the short clip.
              </h2>
              <p className="mt-3 leading-relaxed text-white/70">
                Read a story for the complete founder journey, or watch a Founder Drop for a
                30–90 second lesson first — each drop links back to the full story or episode.
              </p>
            </div>
            <Link href="/founder-drops" data-analytics-label="Stories page Watch Founder Drops" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-3 text-sm font-bold text-[#12202F] transition hover:bg-white">
              Watch Founder Drops <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
        {featuredStory && <FeaturedStory story={featuredStory} />}
        <StoryFeed stories={latestStories} />
      </div>
      <StoriesCTA />
    </main>
  );
}

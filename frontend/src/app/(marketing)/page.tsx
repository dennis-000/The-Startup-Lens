import { Suspense } from "react";
import LandingHero from "@/components/landing/hero/LandingHero";
import HubProof from "@/components/landing/proof/section/HubProof";
import JournalSection from "@/components/landing/journal/section/JournalSection";
import Newsletter from "@/components/newsletter/Newsletter";
import ClosingSection from "@/components/landing/closing/ClosingSection";
import RouteLoading from "@/components/shared/loading/RouteLoading";
import {
  BuildersStartupsPreview,
  FeaturedCourageStory,
  ServicesPortfolioCta,
} from "@/components/landing/home/HomeSections";
import { ownStoriesFirst } from "@/lib/contentPriority";
import {
  fetchPublicBuilders,
  fetchPublicFounderDrops,
  fetchPublicStartups,
  fetchPublicStories,
  fetchPublicSiteContent,
} from "@/lib/api/public";

// Minimal homepage (Dennis, 2026-12-28): hero, cities, featured Courage
// episode, stories, builders/startups, portfolio/services, newsletter,
// closing wordmark (restored at Dennis's request).
// Founder Drops keeps its nav/page but no homepage section.
const MarketingHomeContent = async () => {
  const [builders, startups, fetchedStories, drops, siteContent] = await Promise.all([
    fetchPublicBuilders(),
    fetchPublicStartups(),
    fetchPublicStories(),
    fetchPublicFounderDrops(),
    fetchPublicSiteContent(),
  ]);
  const stories = ownStoriesFirst(fetchedStories);
  const featuredStory =
    stories.find((s) => s.slug === "hardest-part-building-startup-as-student") ??
    stories.find((s) => s.featured) ??
    stories[0];
  const previewStories = stories.filter((s) => s.slug !== featuredStory?.slug);
  const hubCount = new Set([
    ...builders.flatMap((builder) => (builder.city ? [builder.city] : [])),
    ...startups.flatMap((startup) => (startup.city ? [startup.city] : [])),
  ]).size;

  return (
    <main id="top" className="lens-theme-dark bg-tsl-black text-tsl-white">
      <LandingHero builders={builders} startups={startups} stories={stories} drops={drops} content={siteContent["home.hero"]} />
      <HubProof builders={builders} startups={startups} content={siteContent["home.proof"]} />
      <FeaturedCourageStory story={featuredStory} />
      <JournalSection stories={previewStories} content={siteContent["home.journal"]} />
      <BuildersStartupsPreview builders={builders} startups={startups} />
      <ServicesPortfolioCta />
      <Newsletter />
      <ClosingSection
        builders={builders.length}
        startups={startups.length}
        hubs={hubCount}
        content={siteContent["home.closing"]}
      />
    </main>
  );
};

const MarketingHomePage = () => (
  <Suspense fallback={<RouteLoading variant="overview" label="Loading homepage" />}>
    <MarketingHomeContent />
  </Suspense>
);

export default MarketingHomePage;

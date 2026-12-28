import { Suspense } from "react";
import LandingHero from "@/components/landing/hero/LandingHero";
import HubProof from "@/components/landing/proof/section/HubProof";
import ManifestoSection from "@/components/landing/manifesto/section/ManifestoSection";
import LensesSection from "@/components/landing/lenses/section/LensesSection";
import JournalSection from "@/components/landing/journal/section/JournalSection";
import FaqSection from "@/components/landing/faq/section/FaqSection";
import ClosingSection from "@/components/landing/closing/ClosingSection";
import Newsletter from "@/components/newsletter/Newsletter";
import FounderDropsSection from "@/components/landing/founder-drops/FounderDropsSection";
import RouteLoading from "@/components/shared/loading/RouteLoading";
import {
  fetchPublicBuilderJourneys,
  fetchPublicBuilders,
  fetchPublicFounderDrops,
  fetchPublicStartups,
  fetchPublicStories,
  fetchPublicSiteContent,
} from "@/lib/api/public";

// Homepage is the only page in the marketing route group that fetches without
// owning a dedicated segment, so its fallback lives here instead of a group
// loading.tsx that would also flash skeleton UI on static pages.
const MarketingHomeContent = async () => {
  const [builders, startups, stories, drops, siteContent] = await Promise.all([
    fetchPublicBuilders(),
    fetchPublicStartups(),
    fetchPublicStories(),
    fetchPublicFounderDrops(),
    fetchPublicSiteContent(),
  ]);

  const primaryBuilder = builders.find((builder) => builder.featured) ?? builders[0];
  const journeys = primaryBuilder
    ? await fetchPublicBuilderJourneys(primaryBuilder.username)
    : [];
  const featuredStory = stories.find((story) => story.featured) ?? stories[0];
  const hubCount = new Set([
    ...builders.flatMap((builder) => (builder.city ? [builder.city] : [])),
    ...startups.flatMap((startup) => (startup.city ? [startup.city] : [])),
  ]).size;

  return (
    <main id="top" className="lens-theme-dark bg-tsl-black text-tsl-white">
      <LandingHero
        builders={builders}
        startups={startups}
        stories={stories}
        drops={drops}
        content={siteContent["home.hero"]}
      />
      <HubProof builders={builders} startups={startups} content={siteContent["home.proof"]} />
      <ManifestoSection content={siteContent["home.manifesto"]} />
      <LensesSection
        story={featuredStory}
        builder={primaryBuilder}
        journeys={journeys}
        drop={drops[0]}
        content={siteContent["home.lenses"]}
      />
      <JournalSection stories={stories} content={siteContent["home.journal"]} />
      <FounderDropsSection drops={drops} />
      <Newsletter />
      <FaqSection content={siteContent["home.faq"]} />
      <ClosingSection
        builders={builders.length}
        startups={startups.length}
        hubs={hubCount}
        content={siteContent["home.closing"]}
      />
    </main>
  );
};

const MarketingHomePage = () => {
  return (
    <Suspense
      fallback={<RouteLoading variant="overview" label="Loading homepage" />}
    >
      <MarketingHomeContent />
    </Suspense>
  );
};

export default MarketingHomePage;

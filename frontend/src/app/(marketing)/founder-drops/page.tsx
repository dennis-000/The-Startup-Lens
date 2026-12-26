import type { Metadata } from "next";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { Play, ArrowUpRight, Clock } from "lucide-react";
import { fetchPublicFounderDrops, fetchPublicSiteContent } from "@/lib/api/public";
import { resolveContent, SECTION_DEFAULTS } from "@/lib/content/siteContent";

export const metadata: Metadata = {
  alternates: { canonical: "/founder-drops" },
  title: "Founder Drops | The Startup Lens",
  description:
    "Founder videos and interviews, linked to the original source.",
  openGraph: {
    title: "Founder Drops | The Startup Lens",
    description: "Founders in their own words.",
    url: "/founder-drops",
    siteName: "The Startup Lens",
    images: [
      {
        url: "/logos/TheStartUPLens-Logo-white.png",
        width: 1200,
        height: 630,
        alt: "The Startup Lens — Founder Drops",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Founder Drops | The Startup Lens",
    description: "Founders in their own words.",
    images: ["/logos/TheStartUPLens-Logo-white.png"],
  },
};

export default async function FounderDropsPage() {
  const [drops, siteContent] = await Promise.all([fetchPublicFounderDrops(), fetchPublicSiteContent()]);
  const content = resolveContent(SECTION_DEFAULTS["founderDrops.page"], siteContent["founderDrops.page"]);

  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <div className="lens-panel lens-panel-dark mx-auto w-full max-w-[1400px] space-y-14 px-6 py-12 sm:px-10 sm:py-16 lg:px-16 xl:px-20">

        <div className="space-y-6 max-w-3xl">
          <span className="lens-eyebrow">{content.eyebrow}</span>
          <h1 className="heading-hero text-tsl-white">
            {content.headlineLead} <span className="lens-serif">{content.headlineHighlight}</span>
          </h1>
          <p className="text-tsl-white-soft text-lg sm:text-xl font-sans leading-relaxed">
            {content.description}
          </p>
        </div>

        {drops.length === 0 ? (
          <div className="surface-card rounded-[2rem] border border-white/10 p-10 text-center shadow-[0_28px_60px_-30px_rgba(0,0,0,0.7)] sm:p-14">
            <p className="font-display text-xl font-bold tracking-tight text-tsl-white">
              No founder drops published yet
            </p>
            <p className="mt-2 font-inter text-sm text-tsl-grey">
              Check back soon for new lessons from founders in the field.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {drops.map((drop) => (
            <Link
              key={drop.id}
              href={`/founder-drops/${drop.slug}`}
              className="surface-card group flex flex-col justify-between overflow-hidden border border-tsl-dark-grey transition-all duration-300 hover:border-tsl-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
            >
              <div>

                <div className="relative h-52 w-full bg-tsl-surface overflow-hidden">
                  <SafeImage unoptimized
                    src={drop.videoThumbnailUrl}
                    alt=""
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-tsl-black via-tsl-black/30 to-transparent" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-tsl-black/80 border border-tsl-blue text-tsl-blue flex items-center justify-center group-hover:scale-110 group-hover:bg-tsl-blue group-hover:text-tsl-black transition-all shadow-[0_18px_40px_-18px_rgba(56,189,248,0.55)]">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                  </div>

                  <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-[#0A0F18]/90 px-3 py-1.5 font-sans text-xs font-medium text-sky-200 backdrop-blur">
                    <Clock className="w-3 h-3" />
                    <span>{drop.duration}</span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <h2 className="font-display text-xl font-bold tracking-tight text-tsl-white group-hover:text-tsl-blue transition-colors">
                    {drop.title}
                  </h2>

                  <blockquote className="border-l-2 border-sky-300/60 pl-3 text-base leading-relaxed text-tsl-white-soft/90">
                    &ldquo;{drop.quote}&rdquo;
                  </blockquote>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-tsl-dark-grey/60 mt-4 flex items-center justify-between">
                <div className="flex items-center space-x-3 pt-4">
                  <div className="relative w-9 h-9 rounded-full overflow-hidden border border-tsl-dark-grey shrink-0">
                    {drop.avatarUrl ? <SafeImage unoptimized src={drop.avatarUrl} alt={drop.founderName} fill className="object-cover" /> : <span className="flex h-full items-center justify-center bg-[#12202F] text-sm font-semibold text-white" aria-hidden="true">{drop.founderName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>}
                  </div>
                  <div>
                    <div className="lens-serif text-base text-tsl-white">{drop.founderName}</div>
                    <div className="text-[10px] font-sans text-tsl-grey">{drop.founderRole} @ {drop.startupName}</div>
                  </div>
                </div>

                <div className="pt-4 text-tsl-grey group-hover:text-tsl-blue transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </main>
  );
}

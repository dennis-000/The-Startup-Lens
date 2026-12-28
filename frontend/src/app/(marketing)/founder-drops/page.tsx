import type { Metadata } from "next";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { Play, ArrowUpRight, Clock, MessageCircle } from "lucide-react";
import { WHATSAPP_CHANNEL_URL } from "@/lib/socials";
import { fetchPublicFounderDrops, fetchPublicSiteContent } from "@/lib/api/public";
import { resolveContent, SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { isFounderDropShort, sortFounderDrops } from "@/lib/founderDrops";

export const metadata: Metadata = {
  alternates: { canonical: "/founder-drops" },
  title: "Founder Drops | The Startup Lens",
  description:
    "Short clips from founder conversations, each leading to the full story and the startup behind it.",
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
  const [fetchedDrops, siteContent] = await Promise.all([fetchPublicFounderDrops(), fetchPublicSiteContent()]);
  const drops = sortFounderDrops(fetchedDrops);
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
          <p className="max-w-2xl font-sans text-base leading-relaxed text-tsl-grey">
            A Founder Drop is a short clip pulled from a longer founder
            conversation — one hard lesson, in the founder&apos;s own words.
            Watch the Short first, then continue to the full story and explore
            the startup behind it.
          </p>
          <ol className="grid gap-3 sm:grid-cols-3" aria-label="How Founder Drops work">
            {[
              ["1", "Watch the Short", "The trailer: one founder moment."],
              ["2", "Continue to full story", "Get the context, startup and episode."],
              ["3", "Follow or submit", "Join WhatsApp or send your build."],
            ].map(([number, title, detail]) => (
              <li key={number} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#BFE6FA] text-sm font-bold text-[#12202F]">{number}</span>
                <h2 className="mt-3 font-semibold text-tsl-white">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-tsl-grey">{detail}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <Link href="/submit" className="lens-btn lens-btn-primary">
              Submit your founder drop
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/stories" className="lens-btn lens-btn-secondary">
              Read full stories
            </Link>
            <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" data-analytics-label="Founder Drops WhatsApp Channel" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-300/10 px-5 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-300/20">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp Channel
            </a>
          </div>
        </div>

        {drops.length === 0 ? (
          <div className="surface-card rounded-[2rem] border border-white/10 p-10 text-center shadow-[0_28px_60px_-30px_rgba(0,0,0,0.7)] sm:p-14">
            <p className="font-display text-base font-bold sm:text-lg tracking-tight text-tsl-white">
              No founder drops published yet
            </p>
            <p className="mt-2 font-inter text-sm text-tsl-grey">
              Check back soon for new lessons from founders in the field.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {drops.map((drop) => {
            const isShort = isFounderDropShort(drop);
            return (
            <article
              key={drop.id}
              className="surface-card group flex flex-col justify-between overflow-hidden border border-tsl-dark-grey transition-all duration-300 hover:border-tsl-blue/60"
            >
              <div>

                <Link
                  href={`/founder-drops/${drop.slug}`}
                  aria-label={`Watch founder drop: ${drop.title}`}
                  data-analytics-label={`${isShort ? "Founder Drop Short card" : "Founder Drop card"}: ${drop.title}`}
                  className={`relative block w-full overflow-hidden bg-tsl-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tsl-blue ${isShort ? "aspect-[9/16] max-h-[420px]" : "h-52"}`}
                >
                  <SafeImage unoptimized
                    src={drop.videoThumbnailUrl}
                    alt=""
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-tsl-black via-tsl-black/30 to-transparent" />
                  {isShort ? (
                    <span className="absolute left-3 top-3 rounded-full bg-[#BFE6FA] px-3 py-1.5 font-sans text-xs font-bold text-[#12202F]">
                      Watch the Short
                    </span>
                  ) : null}

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-tsl-black/80 border border-tsl-blue text-tsl-blue flex items-center justify-center group-hover:scale-110 group-hover:bg-tsl-blue group-hover:text-tsl-black transition-all shadow-[0_18px_40px_-18px_rgba(56,189,248,0.55)]">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                  </div>

                  {drop.duration ? (
                    <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-[#0A0F18]/90 px-3 py-1.5 font-sans text-xs font-medium text-sky-200 backdrop-blur">
                      <Clock className="w-3 h-3" />
                      <span>{drop.duration}</span>
                    </div>
                  ) : null}
                </Link>

                <div className="p-4 space-y-3">
                  <h2 className="font-display text-base font-bold sm:text-lg tracking-tight text-tsl-white group-hover:text-tsl-blue transition-colors">
                    <Link href={`/founder-drops/${drop.slug}`} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue">
                      {drop.title}
                    </Link>
                  </h2>

                  <blockquote className="border-l-2 border-sky-300/60 pl-3 text-sm line-clamp-3 leading-relaxed text-tsl-white-soft/90">
                    &ldquo;{drop.quote}&rdquo;
                  </blockquote>
                </div>
              </div>

              {(drop.storySlug || drop.startupSlug || drop.sourceUrl) ? (
                <div className="flex flex-wrap gap-x-5 gap-y-1 px-6 pb-2">
                  {drop.storySlug ? (
                    <Link href={`/stories/${drop.storySlug}`} data-analytics-label={`Founder Drop continue to full story: ${drop.title}`} className="inline-flex min-h-11 items-center gap-1 font-sans text-sm font-semibold text-tsl-blue hover:underline">
                      Continue to full story <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                  {drop.startupSlug ? (
                    <Link href={`/startups/${drop.startupSlug}`} className="inline-flex min-h-11 items-center gap-1 font-sans text-sm font-semibold text-tsl-blue hover:underline">
                      Explore {drop.startupName} <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                  {drop.sourceUrl ? (
                    <a href={drop.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-sans text-sm font-semibold text-tsl-blue hover:underline">
                      Watch on YouTube <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              ) : null}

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

                <Link href={`/founder-drops/${drop.slug}`} aria-label={`Open founder drop: ${drop.title}`} className="inline-flex min-h-11 min-w-11 items-center justify-center pt-4 text-tsl-grey transition-colors group-hover:text-tsl-blue">
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
            );
          })}
        </div>
        )}

        <section className="surface-card flex flex-col items-start justify-between gap-5 border border-tsl-dark-grey p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-tsl-white">
              Building something? Share your drop.
            </h2>
            <p className="max-w-xl font-sans text-sm leading-relaxed text-tsl-grey">
              Send us a short clip or your story and we&apos;ll review it for a
              Founder Drop linked to your full story and startup profile.
            </p>
          </div>
          <Link href="/submit" className="lens-btn lens-btn-primary shrink-0">
            Submit your story
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ServicesShowcase from "@/components/services/ServicesShowcase";
import { fetchPublicSiteContent } from "@/lib/api/public";
import { resolveContent, SECTION_DEFAULTS } from "@/lib/content/siteContent";

export const metadata: Metadata = {
  alternates: { canonical: "/discover" },
  title: "Services & Media Partnerships | The Startup Lens",
  description:
    "Documentary filmmaking, video production, event media, and strategic media partnerships for African founders, organisations, and brands.",
  openGraph: {
    title: "Services & Media Partnerships | The Startup Lens",
    description:
      "The Startup Lens helps businesses, organisations, and innovators tell their stories through documentary filmmaking, content creation, and media coverage.",
    url: "/discover",
    siteName: "The Startup Lens",
    images: [
      {
        url: "/logos/TheStartUPLens-Logo-white.png",
        width: 1200,
        height: 630,
        alt: "The Startup Lens — Services",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Services & Media Partnerships | The Startup Lens",
    description:
      "Documentary storytelling, video production, event media, and media partnerships.",
    images: ["/logos/TheStartUPLens-Logo-white.png"],
  },
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Story discovery",
    detail:
      "We align on your audience, core message, and the real people or milestones worth putting on camera.",
  },
  {
    step: "02",
    title: "Field Production",
    detail:
      "We handle filming, founder interviews, event capture and editing — with a small founding team and trusted collaborators.",
  },
  {
    step: "03",
    title: "Release & Reach",
    detail:
      "You receive the main cut plus social-ready clips for your channels. Featured placement on The Startup Lens is labelled.",
  },
];

const CLIENT_TYPES = [
  { who: "Startups & Founders", focus: "Founder stories, product videos, brand storytelling" },
  { who: "Corporates & Businesses", focus: "Brand documentaries, campaigns, video production" },
  { who: "Event Organisers", focus: "Event media, speaker interviews, highlight films" },
  { who: "NGOs & Development Orgs", focus: "Impact storytelling & project documentation" },
  { who: "Accelerators & Incubators", focus: "Cohort features & programme documentation" },
  { who: "Universities & Hubs", focus: "Innovation stories & programme coverage" },
  { who: "Brands & Sponsors", focus: "Sponsored content & media partnerships" },
];

export default async function ServicesPage() {
  const siteContent = await fetchPublicSiteContent();
  const content = resolveContent(SECTION_DEFAULTS["discover.page"], siteContent["discover.page"]);
  return (
    <main className="lens-theme-dark min-h-screen bg-tsl-black text-tsl-white">
      {/* Dark Masthead */}
      <section className="lens-panel-light relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="lens-eyebrow">
                {content.eyebrow}
              </span>
              <h1 className="mt-5 font-inter text-[clamp(2.4rem,5.5vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-tsl-white">
                {content.headlineLead}{" "}
                <span className="lens-serif">{content.headlineHighlight}</span>
              </h1>
              <p className="mt-6 max-w-2xl font-inter text-base leading-relaxed text-tsl-white-soft/80 sm:text-lg">
                {content.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-7 py-3.5 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
                >
                  <span>Start a project</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/portfolio"
                  data-analytics-label="Services See our editorial work portfolio"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-tsl-dark-grey px-6 py-3.5 font-display text-xs font-bold tracking-[0.01em] text-tsl-white transition-colors hover:border-tsl-blue hover:text-tsl-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
                >
                  <span>See our editorial work</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-tsl-dark-grey/60 pt-6 lg:col-span-4 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                { label: "Documentary Craft", value: "Cinema-first" },
                { label: "Coverage", value: "Ghana first" },
                { label: "Boundary", value: "Editorial-safe" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-sans text-[10px] tracking-[0.01em] text-tsl-grey">
                    {stat.label}
                  </p>
                  <p className="mt-1 break-words font-display text-base font-bold leading-tight text-tsl-white sm:text-lg">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Light Interactive Service Explorer */}
      <div className="lens-section-light">
        <ServicesShowcase />
      </div>

      {/* Dark 3-Step Production Process */}
      <section className="border-t border-tsl-dark-grey/60 py-20 sm:py-24">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <div className="max-w-2xl">
            <p className="lens-eyebrow">
              How We Work
            </p>
            <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
              From brief to release in three steps.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-tsl-dark-grey bg-tsl-surface p-7"
              >
                <span className="font-sans text-xs font-bold tracking-[0.01em] text-tsl-blue">
                  Step {item.step}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-tsl-white">
                  {item.title}
                </h3>
                <p className="mt-2 font-inter text-sm leading-relaxed text-tsl-white-soft/80">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Blue Platform vs Commercial Distinction */}
      <section className="lens-section-blue py-20 sm:py-24">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <div className="max-w-2xl">
            <p className="lens-eyebrow">
              Editorial Integrity
            </p>
            <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
              Two sides, one clear boundary.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/20 bg-white/10 p-7 backdrop-blur-sm">
              <p className="lens-eyebrow">
                01 · Editorial platform
              </p>
              <h3 className="mt-3 font-display text-xl font-bold text-tsl-white">
                The Startup Lens Media
              </h3>
              <p className="mt-3 font-inter text-sm leading-relaxed text-tsl-white-soft">
                Independent interviews, builder profiles, and original stories
                documenting African innovators &mdash; never paid placements.
              </p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-7 backdrop-blur-sm">
              <p className="lens-eyebrow">
                02 · Commercial studio
              </p>
              <h3 className="mt-3 font-display text-xl font-bold text-tsl-white">
                Creative &amp; Media Partner
              </h3>
              <p className="mt-3 font-inter text-sm leading-relaxed text-tsl-white-soft">
                Dedicated documentary production, event coverage, and branded
                campaigns commissioned by organisations &mdash; always clearly
                labelled.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <p className="lens-eyebrow">Starting prices</p>
          <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">Honest starting points.</h2>
          <p className="mt-3 max-w-2xl font-inter text-sm leading-relaxed text-tsl-white-soft/80">Final quotes depend on scope, location and deliverables. A 50% deposit confirms production dates. Editorial coverage is never for sale.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Event coverage", price: "from GH₵800", detail: "Essential event film + clips" },
              { name: "Founder profile", price: "from GH₵600", detail: "Partner profile, labelled" },
              { name: "Documentary profile", price: "from GH₵1,200", detail: "Interview-led founder film" },
              { name: "Featured placement", price: "from GH₵300", detail: "30 days, clearly labelled" },
            ].map((item) => (
              <div key={item.name} className="rounded-2xl border border-tsl-dark-grey bg-tsl-surface p-6">
                <h3 className="font-display text-base font-bold text-tsl-white">{item.name}</h3>
                <p className="mt-2 font-display text-2xl font-bold text-tsl-blue">{item.price}</p>
                <p className="mt-2 font-inter text-sm text-tsl-white-soft/75">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Light Who We Work With */}
      <section className="lens-section-light py-20 sm:py-24">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="lens-eyebrow">
                Who we work with
              </p>
              <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
                Built for teams with a story to tell.
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-6 py-3 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
            >
              <span>{content.ctaLabel || "Book a discovery call"}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENT_TYPES.map((client) => (
              <div
                key={client.who}
                className="rounded-2xl border border-tsl-surface-border bg-tsl-surface-elevated p-5 transition-all hover:border-tsl-blue hover:shadow-[0_16px_40px_-18px_rgba(56,189,248,0.3)]"
              >
                <h3 className="font-display text-sm font-bold tracking-tight text-tsl-white">
                  {client.who}
                </h3>
                <p className="mt-2 font-inter text-xs leading-relaxed text-tsl-grey">
                  {client.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

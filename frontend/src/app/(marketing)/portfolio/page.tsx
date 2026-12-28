import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PortfolioDirectory from "@/components/portfolio/PortfolioDirectory";
import { fetchPublicPortfolio } from "@/lib/api/public";

export const metadata: Metadata = {
  alternates: { canonical: "/portfolio" },
  title: "Portfolio | The Startup Lens",
  description:
    "Event coverage, documentary profiles, podcast episodes and Shorts by The Startup Lens — real work documenting Ghana's and Africa's builders.",
  openGraph: {
    title: "Portfolio | The Startup Lens",
    description: "We cover builders. We create the story.",
    url: "/portfolio",
    siteName: "The Startup Lens",
    type: "website",
  },
};

export default async function PortfolioPage() {
  const items = await fetchPublicPortfolio();
  return (
    <main className="lens-theme-dark min-h-screen bg-tsl-black text-tsl-white">
      <section className="px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
        <div className="lens-panel lens-panel-dark mx-auto w-full max-w-[1400px] px-6 py-14 sm:px-10 sm:py-20 lg:px-16 xl:px-20">
          <p className="lens-eyebrow">Portfolio · Event coverage · Documentary · Podcast · Shorts</p>
          <h1 className="heading-hero mt-5 max-w-4xl text-tsl-white">
            We cover builders. <span className="lens-serif">We create the story.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-tsl-white-soft/80">
            The Startup Lens documents founders while the work is still happening — full episodes,
            Shorts trailers, written stories and event coverage. This is the work, honestly labelled
            while the portfolio grows.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/discover" data-analytics-label="Portfolio Book coverage" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-3 font-semibold text-[#12202F]">
              Book coverage <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-semibold text-white">
              Talk to us
            </Link>
          </div>
        </div>
      </section>

      <PortfolioDirectory items={items} />

      <section aria-label="Your event next" className="lens-section-blue py-14 sm:py-20">
        <div className="mx-auto w-full max-w-container px-6 text-center sm:px-10 lg:px-16 xl:px-20">
          <h2 className="mx-auto max-w-3xl font-inter text-3xl font-semibold leading-tight tracking-[-0.04em] text-tsl-white sm:text-5xl">
            Your event <span className="lens-serif text-sky-100">next?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-tsl-white-soft/75">
            Photography, short clips, founder interviews and a recap story your audience can actually share.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/discover" data-analytics-label="Portfolio Your event next services" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-3 font-semibold text-[#12202F]">
              See services &amp; prices <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-6 py-3 font-semibold text-white">
              Book coverage
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

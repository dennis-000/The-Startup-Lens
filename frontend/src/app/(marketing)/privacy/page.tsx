import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy | The Startup Lens",
  description: "What The Startup Lens collects, why, who processes it, and how to correct or delete your data.",
  openGraph: {
    title: "Privacy Policy | The Startup Lens",
    description: "Privacy policy and founder protection principles at The Startup Lens.",
    url: "/privacy",
    siteName: "The Startup Lens",
    images: [
      {
        url: "/logos/TheStartUPLens-Logo-white.png",
        width: 1200,
        height: 630,
        alt: "The Startup Lens — Privacy",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | The Startup Lens",
    description: "Privacy policy at The Startup Lens.",
    images: ["/logos/TheStartUPLens-Logo-white.png"],
  },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <div className="lens-panel lens-panel-light mx-auto w-full max-w-4xl space-y-12 px-6 py-12 sm:px-10 sm:py-16">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center space-x-2 text-xs font-sans text-tsl-grey hover:text-tsl-blue transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </Link>

        <div className="space-y-4">
          <div className="lens-eyebrow">
            <Shield className="w-4 h-4" />
            <span>Legal & data</span>
          </div>
          <h1 className="heading-hero text-tsl-white">
            Privacy <span className="lens-serif lens-highlight">policy.</span>
          </h1>
          <p className="text-xs font-sans text-tsl-grey">
            Effective date: 28 December 2026
          </p>
        </div>

        <div className="surface-card p-8 sm:p-10 border border-tsl-dark-grey space-y-8 text-tsl-white-soft font-sans leading-relaxed text-sm sm:text-base">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-tsl-white">
              1. Our principle
            </h2>
            <p>
              We publish what builders choose to share publicly, what they agree to publish through editorial work, and clearly sourced summaries of public information with links to the original source. We do not sell personal data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-tsl-white">
              2. Information we collect
            </h2>
            <p>
              When you create an account or builder profile, subscribe, submit a startup/story/event, or contact us, we collect:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-tsl-grey">
              <li>Account and profile details (name, email address, role, city/country, bio, profile picture)</li>
              <li>Startup details you submit (name, sector, stage, problem and solution)</li>
              <li>Milestones, stories, submissions and contact messages</li>
              <li>Newsletter details (email address, optional name, signup source, and whether you confirmed or unsubscribed)</li>
              <li>Basic technical data needed to run and secure the site</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-tsl-white">
              3. How we use your data
            </h2>
            <p>
              We use your data to run accounts and profiles, publish what you choose to share, respond to submissions and messages, send the newsletter you asked for, and keep the platform secure. Service providers that process data for us include Vercel (website hosting), Render (API hosting), Neon (database) and Google (sign-in, if you choose it). We use Vercel Analytics for aggregate, cookieless page-view measurement so we can understand which stories and events people read; it does not build advertising profiles.
            </p>
            <p>
              We also run privacy-friendly first-party analytics in our admin dashboard. It records
              anonymous page views, clicks, video plays, referring site, coarse device/browser type
              and country only when our hosting edge provides it. A random visitor/session identifier
              is stored in your browser and hashed before it reaches our database. We do not store
              raw IP addresses, email addresses, names, full browser strings or URL query strings in
              analytics, and we respect Do Not Track / Global Privacy Control signals. Analytics
              events are kept for about 13 months, then deleted, and are used only to understand
              which stories, Founder Drops, events and calls to action help builders.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-tsl-white">
              4. Newsletter (double opt-in)
            </h2>
            <p>
              Our newsletter uses double opt-in. When you sign up, we store your
              email address (and your name, if you give one) as <em>pending</em> and
              send a confirmation email from thestartuplens1@gmail.com. You only
              receive the newsletter after you click the confirmation link in that
              email. If you never confirm, we do not send you newsletter issues.
            </p>
            <p>
              Every newsletter email includes an unsubscribe link. Unsubscribing
              stops future issues; we keep a minimal record of your unsubscribe so
              we do not email you again by mistake. You can also ask us to delete
              your newsletter record entirely using the contact details below. We
              do not sell or rent our subscriber list.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-tsl-white">
              5. Corrections, claims and deletion
            </h2>
            <p>
              To correct, claim or remove a profile or listing, or to delete your account and personal data, contact us through the contact page or at <span className="text-tsl-blue font-sans"><a href="mailto:thestartuplens1@gmail.com" className="text-tsl-blue hover:underline break-all">thestartuplens1@gmail.com</a></span>. We will respond promptly and honour deletion requests, keeping only records we must retain by law.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

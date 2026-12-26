import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Service | The Startup Lens",
  description:
    "Terms for accounts, builder profiles, submissions, media coverage and featured placements at The Startup Lens.",
  openGraph: {
    title: "Terms of Service | The Startup Lens",
    description: "How accounts, profiles, submissions and coverage work at The Startup Lens.",
    url: "/terms",
    siteName: "The Startup Lens",
    locale: "en_GH",
    type: "website",
  },
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Who we are",
    body: [
      "The Startup Lens is a documentary media platform founded in Accra, Ghana. We document founders, startups, stories and events — Ghana first, growing across Africa. By using this site or creating an account, you agree to these terms and our Privacy Policy.",
    ],
  },
  {
    title: "2. Accounts and builder profiles",
    body: [
      "You must provide accurate information and keep your login secure. You are responsible for activity under your account.",
      "Builder profiles must represent you or a venture you are authorised to represent. Do not impersonate another person or company. We may edit, hide or remove profiles that are inaccurate, misleading or abusive.",
    ],
  },
  {
    title: "3. Content you submit",
    body: [
      "You keep ownership of stories, photos, videos, milestones and other content you submit. By submitting, you give The Startup Lens a non-exclusive, royalty-free licence to publish, edit for length and clarity, and share that content on our website and social channels, with credit where practical.",
      "Only submit content you have the right to share. Do not submit confidential information, personal data about other people without their consent, or material that infringes someone else's rights.",
    ],
  },
  {
    title: "4. Editorial coverage, sponsored and featured placement",
    body: [
      "Editorial coverage is chosen by us and is never sold. Paid production work — such as event coverage, profile videos or photography — and any sponsored or featured placement will be clearly labelled.",
      "Listing a startup, story or event does not guarantee coverage, investment, customers or any other outcome.",
    ],
  },
  {
    title: "5. Sourced listings, claims and removals",
    body: [
      "Some startup, story, founder-video and event listings summarise publicly available information and link to the original source. If you are featured and want a correction, to claim your listing, or to have it removed, contact us through the contact page or at thestartuplens1@gmail.com and we will respond promptly.",
    ],
  },
  {
    title: "6. Newsletter",
    body: [
      "The Startup Lens newsletter is double opt-in: signing up sends a confirmation email from thestartuplens1@gmail.com, and you only receive issues after you click the confirmation link. Please only sign up with an email address you control.",
      "You can unsubscribe at any time using the link in every newsletter email. Unsubscribing stops future issues; see our Privacy Policy for how we handle subscriber data.",
    ],
  },
  {
    title: "7. Acceptable use",
    body: [
      "Do not misuse the site: no spam, scraping at scale, attempts to break security, harassment, or unlawful content. We may suspend or delete accounts that break these terms.",
    ],
  },
  {
    title: "8. Events and third-party links",
    body: [
      "Event details come from organisers and may change. Always confirm date, venue and registration with the organiser before travelling or paying. Links to third-party sites and videos are provided for convenience; those services have their own terms.",
    ],
  },
  {
    title: "9. Liability",
    body: [
      "The site is provided as-is. We work to keep information accurate but cannot guarantee completeness. To the extent permitted by Ghanaian law, The Startup Lens is not liable for losses arising from reliance on listings, event changes, or third-party services.",
    ],
  },
  {
    title: "10. Changes and contact",
    body: [
      "We may update these terms as the platform grows; the effective date below will change when we do. Questions: contact page or thestartuplens1@gmail.com.",
      "These terms are a plain-language summary for a founding-stage platform and are not legal advice.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <div className="lens-panel lens-panel-light mx-auto w-full max-w-4xl space-y-12 px-6 py-12 sm:px-10 sm:py-16">
        <Link href="/" className="inline-flex min-h-11 items-center space-x-2 text-xs font-sans text-tsl-grey hover:text-tsl-blue transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </Link>
        <div className="space-y-4">
          <div className="lens-eyebrow">
            <FileText className="w-4 h-4" />
            <span>Legal</span>
          </div>
          <h1 className="heading-hero text-tsl-white">
            Terms of <span className="lens-serif">service.</span>
          </h1>
          <p className="text-sm font-sans text-tsl-grey">Effective date: 26 December 2026</p>
        </div>
        <div className="surface-card space-y-8 border border-tsl-dark-grey p-8 font-sans text-sm leading-relaxed text-tsl-white-soft sm:p-10 sm:text-base">
          {SECTIONS.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="font-display text-xl font-bold text-tsl-white">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </section>
          ))}
          <p>
            See also our{" "}
            <Link href="/privacy" className="text-tsl-blue hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}

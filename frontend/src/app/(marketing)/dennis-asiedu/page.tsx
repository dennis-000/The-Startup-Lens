import type { Metadata } from "next";
import Link from "next/link";
import SafeImage from "@/components/shared/SafeImage";
import SocialLinks from "@/components/shared/SocialLinks";
import { APP_URL } from "@/lib/site";
import { DENNIS_SAME_AS } from "@/lib/socials";

const TITLE = "Dennis Opoku Asiedu (Dennis Asiedu) — Founder & CEO of The Startup Lens";
const DESCRIPTION =
  "Dennis Opoku Asiedu, also known as Dennis Asiedu, is the Accra-based Founder and CEO of The Startup Lens, documenting Ghana's and Africa's builders through documentary storytelling, software and AI.";

export const metadata: Metadata = {
  alternates: { canonical: "/dennis-asiedu" },
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Dennis Asiedu", "Dennis Opoku Asiedu", "Dennis Asiedu Startup Lens", "Dennis Opoku Asiedu founder", "The Startup Lens founder", "Dennis Opoku Asiedu CEO", "The Startup Lens CEO", "Founder and CEO of The Startup Lens"],
  authors: [{ name: "Dennis Opoku Asiedu", url: `${APP_URL}/dennis-asiedu` }],
  openGraph: {
    title: TITLE, description: DESCRIPTION, url: "/dennis-asiedu", siteName: "The Startup Lens",
    type: "profile", locale: "en_GH",
    images: [{ url: "/images/dennis-asiedu.svg", alt: "Dennis Opoku Asiedu, Founder and CEO of The Startup Lens" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/images/dennis-asiedu.svg"] },
};

const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${APP_URL}/dennis-asiedu#person`,
  name: "Dennis Opoku Asiedu",
  alternateName: "Dennis Asiedu",
  url: `${APP_URL}/dennis-asiedu`,
  image: `${APP_URL}/images/dennis-asiedu.svg`,
  jobTitle: "Founder & CEO, The Startup Lens",
  worksFor: { "@type": "Organization", name: "The Startup Lens", url: APP_URL },
  description: DESCRIPTION,
  homeLocation: { "@type": "Place", name: "Accra, Ghana" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Pentecost University" },
  founderOf: { "@type": "Organization", name: "The Startup Lens", url: APP_URL },
  knowsAbout: ["African startups", "Documentary storytelling", "Software engineering", "Artificial intelligence", "Media production"],
  sameAs: DENNIS_SAME_AS,
};

const EPISODES = [
  ["The Hardest Part of Building a Startup as a Student", "/stories/hardest-part-building-startup-as-student"],
  ["Meet Ghana's “Mark Zuckerberg” Building AI for the Blind", "/stories/ghana-mark-zuckerberg-ai-for-the-blind"],
  ["What It Takes to Build Hardware in Ghana", "/stories/build-hardware-in-ghana-emmanuel-boye-quartey"],
  ["He Built a Bakery in College", "/stories/built-a-bakery-in-college"],
] as const;

export default function DennisAsieduPage() {
  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_SCHEMA) }} />
      <article className="lens-panel lens-panel-light mx-auto w-full max-w-5xl px-6 py-12 sm:px-10 sm:py-16">
        <p className="lens-eyebrow">Founder &amp; CEO</p>
        <h1 className="heading-hero mt-3">Dennis Opoku Asiedu</h1>
        <p className="mt-3 text-lg opacity-80">Also known as <strong>Dennis Asiedu</strong> — Founder &amp; CEO of The Startup Lens.</p>
        <div className="mt-10 grid gap-10 md:grid-cols-[320px_1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
            <SafeImage src="/images/dennis-asiedu.svg" alt="Dennis Opoku Asiedu, Founder and CEO of The Startup Lens, in Accra, Ghana" fill unoptimized sizes="(max-width:768px) 100vw, 320px" className="object-cover" />
          </div>
          <div className="space-y-5 leading-relaxed">
            <p>Dennis Opoku Asiedu is the Accra-based Founder &amp; CEO of The Startup Lens, and a software builder and documentary storyteller. He founded <Link className="underline" href="/">The Startup Lens</Link> to document Ghana&apos;s and Africa&apos;s builders while the work is still happening — before the headlines.</p>
            <p>He graduated from Pentecost University in 2026 with a BSc in Information Technology, and works across software, AI-assisted media, partnership outreach and event coverage. His projects include VoiceAid Health and Akan speech tools, alongside The Startup Lens podcast and builder interviews.</p>
            <p>Through The Startup Lens, Dennis Asiedu interviews founders, covers startup events, and publishes stories, founder drops and a builder index so early-stage work is visible and on the record.</p>
            <SocialLinks group="dennis" label="Dennis Asiedu online" />
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full bg-[#12202F] px-6 py-3 text-sm font-semibold text-white">Contact Dennis</Link>
              <Link href="/builders/dennis-asiedu" className="inline-flex min-h-11 items-center rounded-full border px-6 py-3 text-sm font-semibold">Builder profile</Link>
              <Link href="/about" className="inline-flex min-h-11 items-center rounded-full border px-6 py-3 text-sm font-semibold">About The Startup Lens</Link>
            </div>
          </div>
        </div>
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">The Startup Lens episodes by Dennis Asiedu</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {EPISODES.map(([title, href]) => (
              <li key={href}><Link href={href} className="block min-h-11 rounded-2xl border p-5 font-medium hover:underline">{title}</Link></li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}

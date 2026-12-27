import type { Metadata } from "next";
import AboutMasthead from "@/components/about/hero/AboutMasthead";
import ProblemStatement from "@/components/about/sections/problem/ProblemStatement";
import IdentitySection from "@/components/about/sections/identity/IdentitySection";
import FounderSection from "@/components/about/sections/founder/FounderSection";
import PlatformPillars from "@/components/about/sections/platform/PlatformPillars";
import AboutCTA from "@/components/about/cta/AboutCTA";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About The Startup Lens — Dennis Opoku Asiedu, Founder & CEO",
  description:
    "The Startup Lens was founded in Accra by Dennis Opoku Asiedu (Dennis Asiedu), its Founder & CEO, to document Ghana's and Africa's builders before the headlines.",
  openGraph: {
    title: "About The Startup Lens — Dennis Opoku Asiedu, Founder & CEO",
    description:
      "The Startup Lens was founded in Accra by Dennis Opoku Asiedu (Dennis Asiedu), its Founder & CEO, to document Ghana's and Africa's builders before the headlines.",
    url: "/about",
    siteName: "The Startup Lens",
    images: [
      {
        url: "/logos/TheStartUPLens-Logo-white.png",
        width: 1200,
        height: 630,
        alt: "The Startup Lens — About",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About The Startup Lens — Dennis Opoku Asiedu, Founder & CEO",
    description:
      "The Startup Lens was founded in Accra by Dennis Opoku Asiedu (Dennis Asiedu), its Founder & CEO, to document Ghana's and Africa's builders before the headlines.",
    images: ["/logos/TheStartUPLens-Logo-white.png"],
  },
};

export default function AboutPage() {
  return (
    <main className="lens-theme-dark min-h-screen bg-tsl-black text-tsl-white">
      <AboutMasthead />
      <div className="lens-section-light">
        <ProblemStatement />
      </div>
      <div className="lens-section-blue">
        <IdentitySection />
      </div>
      <div className="lens-section-light">
        <FounderSection />
      </div>
      <PlatformPillars />
      <AboutCTA />
    </main>
  );
}

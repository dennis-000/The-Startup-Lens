import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import { APP_URL } from "@/lib/site";
import { DENNIS_SAME_AS, TSL_SAME_AS } from "@/lib/socials";
import { getServerViewer } from "@/lib/api/authServer";
import { fetchPublicSiteContent } from "@/lib/api/public";
import SiteContentProvider from "@/components/content/SiteContentProvider";

const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "The Startup Lens",
  url: APP_URL,
  logo: `${APP_URL}/logos/TheStartUPLens-Logo-white.png`,
  description:
    "A documentary media platform founded in Accra, documenting Ghana's builders first — founders, startups, stories and events.",
  sameAs: TSL_SAME_AS,
  founder: {
    "@type": "Person",
    "@id": `${APP_URL}/dennis-asiedu#person`,
    name: "Dennis Opoku Asiedu",
    alternateName: "Dennis Asiedu",
    jobTitle: "Founder & CEO, The Startup Lens",
    url: `${APP_URL}/dennis-asiedu`,
    image: `${APP_URL}/images/dennis-asiedu.svg`,
    sameAs: DENNIS_SAME_AS,
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0F18",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  alternates: { canonical: "/" },
  title: "The Startup Lens | See What's Being Built Next",
  description:
    "Founded and led by Dennis Opoku Asiedu (Dennis Asiedu), Founder & CEO, in Accra. Documenting Ghana's founders and early-stage startups first — stories, builder profiles, startup index and events, on the record while the work happens.",
  icons: {
    icon: "/logos/shirt-logo.png",
    shortcut: "/logos/shirt-logo.png",
    apple: "/logos/shirt-logo.png",
  },
  keywords: [
    "African startups",
    "African founders",
    "Build in Public Africa",
    "African Tech Ecosystem",
    "Early stage startups Africa",
    "Accra startups",
    "Ghana founders", "Dennis Asiedu", "Dennis Opoku Asiedu", "The Startup Lens founder", "The Startup Lens CEO", "Dennis Opoku Asiedu CEO",
  ],
  authors: [{ name: "Dennis Opoku Asiedu", url: `${APP_URL}/dennis-asiedu` }],
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
  openGraph: {
    title: "The Startup Lens | See What's Being Built Next",
    description:
      "Ghana-first stories, builder profiles and startups — documented before the headlines.",
    url: APP_URL,
    siteName: "The Startup Lens",
    images: [
      {
        url: "/logos/TheStartUPLens-Logo-white.png",
        width: 1200,
        height: 630,
        alt: "The Startup Lens Brand Logo",
      },
    ],
    locale: "en_GH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Startup Lens | See What's Being Built Next",
    description: "Ghana-first founder stories and startup progress, documented in public.",
    images: ["/logos/TheStartUPLens-Logo-white.png"],
  },
};

const RootLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const [viewer, siteContent] = await Promise.all([
    getServerViewer(),
    fetchPublicSiteContent(),
  ]);

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://the-startup-lens-api.onrender.com" />
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Montserrat:wght@500..800&family=Space+Grotesk:wght@500..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-tsl-black text-tsl-white selection:bg-tsl-blue selection:text-tsl-black antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_SCHEMA),
          }}
        />
        <Analytics />
        <AnalyticsTracker />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-tsl-blue focus:px-5 focus:py-3 focus:font-sans focus:text-xs focus:font-bold focus:tracking-[0.01em] focus:text-tsl-black"
        >
          Skip to content
        </a>
        <SiteContentProvider content={siteContent}>
          <Navbar
            initialViewer={
              viewer ? { username: viewer.builder?.username ?? null } : null
            }
          />
          <div id="main-content" tabIndex={-1} className="outline-none">{children}</div>
          <Footer />
        </SiteContentProvider>
      </body>
    </html>
  );
};

export default RootLayout;

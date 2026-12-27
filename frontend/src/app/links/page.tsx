import type { Metadata } from "next";
import LinksPage from "@/components/links/LinksPage";
import { APP_URL } from "@/lib/site";

const TITLE = "Dennis Opoku Asiedu, Founder & CEO of The Startup Lens — All Links";
const DESCRIPTION =
  "Every link in one place: Dennis Opoku Asiedu, Founder and CEO of The Startup Lens (software engineer and AI builder in Accra, Ghana), and The Startup Lens — documenting Africa's builders through founder stories, lessons and field notes.";

export const metadata: Metadata = {
  alternates: { canonical: "/links" },
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Dennis Opoku Asiedu",
    "Dennis Asiedu",
    "The Startup Lens",
    "Dennis Asiedu links",
    "The Startup Lens links",
    "Dennis Opoku Asiedu CEO",
    "The Startup Lens CEO",
    "African founders",
    "Ghana startups",
  ],
  authors: [{ name: "Dennis Opoku Asiedu", url: `${APP_URL}/dennis-asiedu` }],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/links",
    siteName: "The Startup Lens",
    type: "website",
    locale: "en_GH",
    images: [
      {
        url: "/images/dennis-founder-ceo.svg",
        width: 1000,
        height: 1250,
        alt: "Dennis Opoku Asiedu, Founder and CEO of The Startup Lens",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/dennis-founder-ceo.svg"],
  },
};

export default function LinksRoutePage() {
  return <LinksPage />;
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/shared/Logo";
import NewsletterForm from "@/components/newsletter/NewsletterForm";
import { OFFICIAL_EMAIL } from "@/lib/site";
import { fetchSiteContentApi } from "@/lib/api/admin";
import { FOOTER_DEFAULTS, resolveContent } from "@/lib/content/siteContent";
import SocialLinks from "@/components/shared/SocialLinks";

const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { name: "Editorial Stories", href: "/stories" },
      { name: "Builders On Radar", href: "/builders" },
      { name: "Startup Index", href: "/startups" },
      { name: "Founder Drops", href: "/founder-drops" },
      { name: "Services", href: "/discover" },
      { name: "Portfolio", href: "/portfolio" },
    ],
  },
  {
    title: "Platform",
    links: [
      { name: "About The Lens", href: "/about" },
      { name: "Founder & CEO — Dennis Asiedu", href: "/dennis-asiedu" },
      { name: "Submit Startup", href: "/submit" },
      { name: "Submit Story", href: "/submit" },
      { name: "Events", href: "/events" },
      { name: "Contact Team", href: "/contact" },
    ],
  },
  {
    title: "Builders",
    links: [
      { name: "Create Profile", href: "/signup" },
      { name: "Document Journey", href: "/signup" },
      { name: "Sign In", href: "/login" },
      { name: "Terms", href: "/terms" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const [content, setContent] = useState(FOOTER_DEFAULTS);
  useEffect(() => {
    let active = true;
    fetchSiteContentApi()
      .then((map) => { if (active) setContent(resolveContent(FOOTER_DEFAULTS, map["global.footer"])); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const isAuthPage = pathname === "/login" || pathname === "/signup" || pathname === "/links";
  if (isAuthPage) return null;

  return (
    <footer className="lens-chrome-dark relative px-3 pb-3 text-tsl-white sm:px-5 sm:pb-5">
      <div className="mx-auto w-full max-w-[1400px] rounded-[2rem] border border-white/10 bg-[#0E1826] px-6 pb-10 pt-12 shadow-[0_24px_50px_-28px_rgba(0,0,0,0.8)] sm:px-10 sm:pt-14 lg:px-16 xl:px-20">
        <div className="mb-12 flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-12 lg:flex-row lg:items-center">
          <div className="space-y-1 max-w-md">
            <div className="font-sans text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
              {content.headlineLead} <span className="lens-serif lens-highlight">{content.headlineHighlight}</span>
            </div>
            <p className="font-sans text-base text-white/70">
              {content.subcopy}
            </p>
          </div>

          <div className="w-full max-w-xl lg:w-auto">
            <NewsletterForm source="footer" variant="compact" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12 border-b border-white/[0.08] pb-14 md:grid-cols-12">
          <div className="md:col-span-5 space-y-6">
            <Logo variant="light" size="lg" />
            <p className="max-w-md font-sans text-sm leading-relaxed text-white/65">
              {content.blurb}
            </p>
            <a href={`mailto:${OFFICIAL_EMAIL}`} className="inline-flex min-h-11 items-center break-all font-sans text-sm text-sky-200 hover:underline">
              {OFFICIAL_EMAIL}
            </a>
            <SocialLinks group="tsl" label="Follow The Startup Lens" />
            <a href="https://whatsapp.com/channel/0029Vb7U01g3LdQbdsk6lJ0d" target="_blank" rel="noopener noreferrer" data-analytics-label="Footer WhatsApp Channel" className="inline-flex min-h-11 items-center rounded-full border border-emerald-300/30 bg-emerald-300/10 px-4 py-2 font-sans text-sm font-semibold text-emerald-200 transition hover:bg-emerald-300/20">
              Follow our WhatsApp Channel
            </a>
            <SocialLinks group="dennis" label="Founder & CEO Dennis Asiedu" />
            <div className="pt-2">
              <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-4 py-1.5 font-sans text-xs font-semibold text-sky-200">
                <span>{content.badge}</span>
              </span>
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="space-y-4">
                <h4 className="font-sans text-sm font-semibold text-white/55">
                  {column.title}
                </h4>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center font-sans text-sm text-white/75 transition-colors duration-200 hover:text-sky-200"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-7 font-sans text-xs text-white/55 sm:flex-row">
          <p suppressHydrationWarning>© {new Date().getFullYear()} The Startup Lens. Documenting Ghana&apos;s builders first.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5">
            <Link href="/dennis-asiedu" className="inline-flex min-h-11 items-center transition-colors hover:text-white">Dennis Opoku Asiedu</Link>
            <Link href="/privacy" className="inline-flex min-h-11 items-center transition-colors hover:text-white">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

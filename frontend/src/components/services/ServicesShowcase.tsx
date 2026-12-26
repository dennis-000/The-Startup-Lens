"use client";

import { SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { useSiteSection } from "@/lib/content/useSiteSection";

import { useState } from "react";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Compass,
  Film,
  Handshake,
  Megaphone,
  Newspaper,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CoreService {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  imageUrl: string;
  deliverables: string[];
  bestFor: string[];
  icon: "film" | "camera" | "megaphone" | "handshake";
}

const CORE_SERVICES: CoreService[] = [
  {
    id: "storytelling",
    number: "01",
    title: "Documentary & Founder Storytelling",
    shortDesc: "Origin stories, executive interviews & startup documentaries.",
    fullDesc:
      "We sit with founders and leadership teams to craft documentary-grade narratives that capture the human grit, conviction, and craft behind your brand.",
    imageUrl:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&q=80&w=1200",
    deliverables: [
      "Founder & executive interviews",
      "Company origin & startup documentaries",
      "Product & innovation stories",
      "Brand documentary films",
    ],
    bestFor: ["Startups & Founders", "Corporates", "Accelerators"],
    icon: "film",
  },
  {
    id: "production",
    number: "02",
    title: "Video Production & Content Creation",
    shortDesc: "Promotional films, social cuts & behind-the-scenes reels.",
    fullDesc:
      "End-to-end visual production built for modern distribution — from flagship launch films to crisp vertical reels repurposed for LinkedIn, YouTube, and Instagram.",
    imageUrl:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&q=80&w=1200",
    deliverables: [
      "Promotional & product launch videos",
      "Interview & studio production",
      "Behind-the-scenes culture content",
      "Short-form editing & repurposing",
    ],
    bestFor: ["Growing Brands", "Product Teams", "Businesses"],
    icon: "camera",
  },
  {
    id: "events",
    number: "03",
    title: "Event Media & Documentation",
    shortDesc: "On-ground filming, speaker interviews & recap documentaries.",
    fullDesc:
      "We turn live summits, demo days, and hackathons into evergreen media assets that keep driving visibility months after the venue clears.",
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200",
    deliverables: [
      "Event photography & videography",
      "Speaker & participant interviews",
      "Event highlight & recap films",
      "Real-time social media coverage",
    ],
    bestFor: ["Event Organisers", "Universities & Hubs", "NGOs"],
    icon: "megaphone",
  },
  {
    id: "partnerships",
    number: "04",
    title: "Media Partnerships & Campaigns",
    shortDesc: "Sponsored series, ecosystem campaigns & media distribution.",
    fullDesc:
      "Collaborate with The Startup Lens to co-produce storytelling campaigns and reach our founding-cohort audience in Ghana and beyond.",
    imageUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200",
    deliverables: [
      "Official event media partnerships",
      "Sponsored storytelling series",
      "Multi-channel campaign documentation",
      "Media distribution partnerships",
    ],
    bestFor: ["Brands & Sponsors", "Development Orgs", "Ecosystem Funds"],
    icon: "handshake",
  },
];

const SUPPORTING_CAPABILITIES = [
  {
    title: "Digital & Editorial Storytelling",
    description:
      "Long-form editorial features, founder & company profiles, industry insights, and written content campaigns.",
    icon: Newspaper,
  },
  {
    title: "Ecosystem & Innovation Coverage",
    description:
      "Hackathon and accelerator documentation, research storytelling, and community innovation features.",
    icon: Compass,
  },
];

function renderIcon(icon: CoreService["icon"]) {
  switch (icon) {
    case "film":
      return <Film className="h-5 w-5" />;
    case "camera":
      return <Camera className="h-5 w-5" />;
    case "megaphone":
      return <Megaphone className="h-5 w-5" />;
    case "handshake":
      return <Handshake className="h-5 w-5" />;
  }
}

export default function ServicesShowcase() {
  const content = useSiteSection("discover.services", SECTION_DEFAULTS["discover.services"]);
  const [activeId, setActiveId] = useState<string>(CORE_SERVICES[0].id);
  const activeService =
    CORE_SERVICES.find((s) => s.id === activeId) || CORE_SERVICES[0];

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-sans text-xs tracking-[0.01em] text-tsl-blue">
              {content.eyebrow}
            </p>
            <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">
              {content.headlineLead} {content.headlineHighlight}
            </h2>
          </div>
          <p className="font-sans text-xs tracking-[0.01em] text-tsl-grey">
            {content.description}
          </p>
        </div>

        {/* Interactive Split-Pane Studio Selector */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {CORE_SERVICES.map((service) => {
              const active = service.id === activeService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveId(service.id)}
                  className={cn(
                    "group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black",
                    active
                      ? "border-tsl-blue bg-tsl-surface shadow-md"
                      : "border-tsl-surface-border bg-tsl-surface-elevated hover:border-tsl-blue/50 hover:bg-tsl-surface"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                      active
                        ? "bg-tsl-blue text-tsl-black"
                        : "bg-tsl-blue/10 text-tsl-blue"
                    )}
                  >
                    {renderIcon(service.icon)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[10px] font-bold tracking-[0.01em] text-tsl-blue">
                        {service.number}
                      </span>
                    </div>
                    <span className="block mt-1 font-display text-base font-bold tracking-tight text-tsl-white sm:text-lg">
                      {service.title}
                    </span>
                    <p className="mt-1 font-inter text-xs leading-relaxed text-tsl-grey">
                      {service.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-tsl-surface-border bg-tsl-surface shadow-sm">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-tsl-surface-elevated">
                <SafeImage unoptimized
                  src={activeService.imageUrl}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-white">
                  <div>
                    <span className="rounded-full bg-tsl-blue px-3 py-1 font-sans text-[10px] font-bold tracking-[0.01em] text-tsl-black">
                      Service {activeService.number}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                      {activeService.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                <div>
                  <p className="font-inter text-base leading-relaxed text-tsl-white-soft">
                    {activeService.fullDesc}
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {activeService.deliverables.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2.5 rounded-xl border border-tsl-surface-border bg-tsl-surface-elevated px-3.5 py-2.5 font-inter text-sm text-tsl-white"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-tsl-blue" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-tsl-surface-border pt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-sans text-[10px] tracking-[0.01em] text-tsl-grey">
                      Best for:
                    </span>
                    {activeService.bestFor.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-tsl-blue/10 px-3 py-1 font-sans text-[10px] font-semibold text-tsl-blue"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href="/contact"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-6 py-3 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue focus-visible:ring-offset-2 focus-visible:ring-offset-tsl-black"
                  >
                    <span>Book this service</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Supporting Capabilities */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SUPPORTING_CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="flex items-start gap-4 rounded-2xl border border-tsl-surface-border bg-tsl-surface-elevated p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tsl-blue/10 text-tsl-blue">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-sans text-[10px] tracking-[0.01em] text-tsl-blue">
                    Supporting Capability
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-tsl-white">
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 font-inter text-sm leading-relaxed text-tsl-grey">
                    {cap.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

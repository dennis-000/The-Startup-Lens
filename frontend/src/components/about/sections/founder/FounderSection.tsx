"use client";

import { SECTION_DEFAULTS } from "@/lib/content/siteContent";
import { useSiteSection } from "@/lib/content/useSiteSection";

import { useState } from "react";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight, Users, ChevronDown } from "lucide-react";
import SectionHeading from "@/components/shared/section-heading/SectionHeading";
import Reveal from "@/components/shared/motion/Reveal";
import SocialLinks from "@/components/shared/SocialLinks";

const TEAM_ROLES = [
  {
    name: "Dennis Opoku Asiedu",
    role: "Founder & CEO",
    focus: "Direction, storytelling & product",
  },
  {
    name: "Open role",
    role: "Videographer / Editor",
    focus: "Founder interviews & event coverage",
  },
  {
    name: "Open role",
    role: "Content & Research Writer",
    focus: "Stories, field notes & verification",
  },
  {
    name: "Open role",
    role: "Partnerships & Events",
    focus: "Event partners & community",
  },
];

export default function FounderSection() {
  const content = useSiteSection("about.founder", SECTION_DEFAULTS["about.founder"]);
  const [showTeam, setShowTeam] = useState(false);
  if (!content.visible) return null;

  return (
    <section id="team" className="relative py-20 sm:py-28">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <SectionHeading
          eyebrow={content.eyebrow}
          title={`${content.headlineLead} ${content.headlineHighlight}`}
          description={content.founderBio}
        />

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          {/* Creative Framed Founder Portrait */}
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -left-3 -top-3 h-full w-full rounded-[28px] border-2 border-tsl-blue/40" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated shadow-xl">
                {content.founderImageUrl ? (
                  <SafeImage
                    src={content.founderImageUrl}
                    alt={`${content.founderName} — Founder & CEO of The Startup Lens`}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#12202F] px-8 text-center">
                    <div>
                      <p className="font-display text-7xl font-semibold text-white" aria-hidden="true">
                        {content.founderName.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                      </p>
                      <p className="mt-3 text-sm text-white/65">Founder photo coming with the founding cohort launch.</p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 text-white">
                  <span className="inline-flex min-h-8 items-center rounded-full bg-[#BFE6FA] px-3 py-1 font-sans text-xs font-semibold text-[#12202F]">
                    Founder &amp; CEO
                  </span>
                  <p className="lens-serif mt-2 text-3xl">
                    {content.founderName}
                  </p>
                  <p className="font-sans text-[11px] tracking-[0.01em] text-white/75">
                    {content.founderRole}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Concise Story + Interactive Team Reveal */}
          <Reveal className="lg:col-span-7" delay={0.08}>
            <div className="rounded-[24px] border border-tsl-surface-border bg-tsl-surface-elevated p-7 sm:p-9">
              <p className="font-sans text-xs tracking-[0.01em] text-tsl-blue">
                The Origin Story
              </p>

              <div className="mt-4 space-y-4 font-inter text-base leading-relaxed text-tsl-white-soft">
                <p>
                  Working across software, media and Ghana&apos;s tech ecosystem, Dennis saw talented founders solving real problems with almost zero visibility.
                </p>
                <p>
                  He launched The Startup Lens to document builders while the work is still raw — starting with Ghana&apos;s founding cohort.
                </p>
              </div>

              <div className="mt-6"><SocialLinks group="dennis" label="Dennis Asiedu online" /></div>
              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-tsl-surface-border pt-6">
                <Link href="/dennis-asiedu" className="inline-flex min-h-11 items-center rounded-full border px-5 py-2.5 text-xs font-bold">Meet Dennis Opoku Asiedu</Link>
                <button
                  type="button"
                  onClick={() => setShowTeam((prev) => !prev)}
                  aria-expanded={showTeam}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-5 py-2.5 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>{showTeam ? "Hide team & open roles" : "Team & open roles"}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      showTeam ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <Link
                  href="/submit"
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-bold tracking-[0.01em] text-tsl-blue hover:underline"
                >
                  <span>Pitch a builder story</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {showTeam && (
                <div className="mt-6 grid gap-3 border-t border-tsl-surface-border pt-6 sm:grid-cols-2">
                  {TEAM_ROLES.map((member) => (
                    <div
                      key={member.name}
                      className="rounded-2xl border border-tsl-surface-border bg-tsl-surface p-4"
                    >
                      <p className="font-display text-sm font-bold tracking-tight text-tsl-white">
                        {member.name}
                      </p>
                      <p className="mt-0.5 font-sans text-[10px] tracking-[0.01em] text-tsl-blue">
                        {member.role}
                      </p>
                      <p className="mt-2 font-inter text-xs text-tsl-grey">
                        {member.focus}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import BuilderAvatar from "@/components/shared/avatar/BuilderAvatar";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Layers,
  MapPin,
  Quote,
  ShieldCheck,
  User,
} from "lucide-react";
import Reveal from "@/components/shared/motion/Reveal";
import JourneyTimeline from "@/components/builders/detail/timeline/JourneyTimeline";
import SocialLinks from "@/components/shared/SocialLinks";
import ConnectButton from "@/components/builders/ConnectButton";
import { getBuilderProfileData } from "@/components/builders/detail/model/builderProfile";
import {
  fetchPublicBuilderByUsername,
  fetchPublicBuilderJourneys,
  fetchPublicBuilders,
  fetchPublicFounderDrops,
  fetchPublicStartups,
} from "@/lib/api/public";
import { getServerViewer } from "@/lib/api/authServer";

interface BuilderProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: BuilderProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const builder = await fetchPublicBuilderByUsername(username);

  if (!builder) {
    return {
      title: "Builder Not Found | The Startup Lens",
    };
  }

  const title = `${builder.displayName} (${builder.role}) | The Startup Lens`;

  return {
    title,
    alternates: { canonical: `/builders/${builder.username}` },
    description: builder.bio,
    openGraph: {
      title,
      description: builder.bio,
      url: `/builders/${builder.username}`,
      siteName: "The Startup Lens",
      type: "profile",
      images: builder.avatarUrl
        ? [{ url: builder.avatarUrl, alt: builder.displayName }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: builder.bio,
      images: builder.avatarUrl ? [builder.avatarUrl] : undefined,
    },
  };
}

export default async function BuilderProfilePage({
  params,
}: BuilderProfilePageProps) {
  const { username } = await params;
  const [
    builder,
    journeys,
    allBuilders,
    startups,
    founderDrops,
    viewer,
  ] = await Promise.all([
    fetchPublicBuilderByUsername(username),
    fetchPublicBuilderJourneys(username),
    fetchPublicBuilders(),
    fetchPublicStartups(),
    fetchPublicFounderDrops(),
    getServerViewer(),
  ]);

  if (!builder) notFound();

  const isOwnProfile = viewer?.builder?.username === builder.username;

  const {
    builderIndex,
    startup,
    founderDrop,
    relatedBuilders,
    joinedDate,
    stats,
  } = getBuilderProfileData({
    builder,
    allBuilders,
    startups,
    journeys,
    founderDrops,
  });

  return (
    <main className="lens-theme-dark min-h-screen bg-tsl-black text-tsl-white">
      <div className="lens-page-shell lens-panel-light mx-auto w-full max-w-[1400px] px-6 pb-12 pt-32 sm:px-10 sm:pt-40 lg:px-16 xl:px-20">
        <Reveal>
          <Link
            href="/builders"
            className="lens-btn lens-btn-secondary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to all builders
          </Link>
        </Reveal>

        <Reveal delay={0.06}>
          <header className="mt-10 border-b border-tsl-dark-grey/60 pb-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
                <div className="relative h-28 w-28 shrink-0 -rotate-2 overflow-hidden rounded-[2rem] bg-tsl-surface shadow-[0_24px_50px_-24px_rgba(2,20,38,0.55)] sm:h-36 sm:w-36">
                  <BuilderAvatar name={builder.displayName} avatarUrl={builder.avatarUrl} className="h-full w-full rounded-none" textClassName="text-4xl" />
                </div>

                <div className="min-w-0">
                  <p className="lens-eyebrow">
                    Builder profile ·{" "}
                    {String(builderIndex + 1).padStart(2, "0")}
                  </p>

                  <h1 className="mt-4 flex flex-wrap items-center gap-3 font-inter text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.94] tracking-[-0.05em] text-tsl-white">
                    <span className="lens-serif">{builder.displayName}</span>
                    {builder.featured && (
                      <ShieldCheck
                        className="h-7 w-7 shrink-0 text-tsl-blue sm:h-9 sm:w-9"
                        aria-label="Featured builder"
                      />
                    )}
                  </h1>

                  <p className="mt-4 text-[11px] tracking-[0.01em] text-tsl-grey">
                    {builder.role} <span className="text-tsl-grey/40">/</span>{" "}
                    <span className="text-tsl-blue">{builder.startupName}</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] tracking-[0.01em] text-tsl-grey">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-tsl-blue" />
                      {builder.city ? `${builder.city}, ` : ""}
                      {builder.country}
                    </span>
                    <span className="text-tsl-grey/40">/</span>
                    <span>Joined {joinedDate}</span>
                  </div>
                </div>
              </div>

              {!isOwnProfile && (
                <ConnectButton
                  username={builder.username}
                  name={builder.displayName}
                  signedIn={Boolean(viewer)}
                />
              )}
              {builder.username === "dennis-asiedu" ? <div className="mt-5"><SocialLinks group="dennis" label="Dennis Asiedu online" /></div> : null}
            </div>
          </header>
        </Reveal>

        <Reveal delay={0.1}>
          <dl className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[1.5rem] border border-tsl-surface-border bg-white/70 px-4 py-6 sm:px-6"
              >
                <dt className="text-[9px] tracking-[0.01em] text-tsl-grey">
                  {stat.label}
                </dt>
                <dd className="mt-2 font-inter text-2xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <section className="lens-section-light py-16 sm:py-20">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <Reveal>
                <div className="rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated p-6 sm:p-8">
                  <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.01em] text-tsl-blue">
                    <User className="h-3.5 w-3.5" />
                    Builder bio
                  </p>

                  <p className="mt-4 font-inter text-base leading-relaxed text-tsl-white-soft">
                    {builder.bio}
                  </p>

                  {builder.skills.length > 0 && (
                    <div className="mt-6 border-t border-tsl-surface-border pt-5">
                      <p className="text-[9px] tracking-[0.01em] text-tsl-grey">
                        Core domains
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {builder.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-tsl-surface-border bg-tsl-surface px-2.5 py-1 text-[9px] tracking-[0.01em] text-tsl-white-soft"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Reveal>

              {startup && (
                <Reveal delay={0.04}>
                  <div className="group rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated p-6 transition-colors hover:border-tsl-blue/60 sm:p-8">
                    <div className="flex items-center justify-between gap-4">
                      <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.01em] text-tsl-blue">
                        <Layers className="h-3.5 w-3.5" />
                        Primary venture
                      </p>
                      <span className="rounded-full border border-tsl-surface-border bg-tsl-surface px-2.5 py-1 text-[9px] tracking-[0.01em] text-tsl-grey">
                        {startup.category}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue">
                      {startup.name}
                    </h2>
                    <p className="mt-1.5 font-inter text-xs font-medium text-tsl-blue">
                      {startup.tagline}
                    </p>
                    <p className="mt-4 line-clamp-3 font-inter text-sm leading-relaxed text-tsl-white-soft">
                      {startup.description}
                    </p>

                    <Link
                      href={`/startups/${startup.slug}`}
                      className="mt-6 flex items-center justify-between gap-4 rounded-full border border-tsl-surface-border bg-tsl-surface px-4 py-2.5 text-[9px] font-semibold tracking-[0.01em] text-tsl-white transition-colors duration-300 hover:border-tsl-blue hover:bg-tsl-blue hover:text-tsl-black"
                    >
                      Explore {startup.name} profile
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Reveal>
              )}

              {founderDrop && (
                <Reveal delay={0.08}>
                  <div className="rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated p-6 sm:p-8">
                    <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.01em] text-tsl-blue">
                      <Quote className="h-3.5 w-3.5" />
                      Founder drop / raw signal
                    </p>

                    <blockquote className="mt-4 border-l-2 border-tsl-blue pl-4 font-inter text-sm italic leading-relaxed text-tsl-white-soft">
                      &ldquo;{founderDrop.quote}&rdquo;
                    </blockquote>

                    <Link
                      href={`/founder-drops/${founderDrop.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.01em] text-tsl-blue transition-colors hover:underline"
                    >
                      Watch the drop{founderDrop.duration ? ` (${founderDrop.duration})` : ""}
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </Reveal>
              )}
            </div>

            <Reveal delay={0.06} className="lg:col-span-8">
              <div className="rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated p-6 sm:p-8 lg:p-10">
                <div className="flex flex-col gap-3 border-b border-tsl-surface-border pb-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.01em] text-tsl-blue">
                      Chronology
                    </p>
                    <h2 className="mt-2 font-inter text-2xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-3xl">
                      Living build journey
                    </h2>
                  </div>
                  <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                    {journeys.length} milestones
                  </p>
                </div>

                {journeys.length > 0 ? (
                  <JourneyTimeline entries={journeys} />
                ) : (
                  <p className="py-10 font-inter text-sm text-tsl-grey">
                    No build logs published yet.
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="lens-page-shell lens-panel-dark mx-auto w-full max-w-[1400px] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 xl:px-20">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                Keep scanning
              </p>
              <h2 className="mt-2 font-inter text-2xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-3xl">
                More builders
              </h2>
            </div>
            <Link
              href="/builders"
              className="group inline-flex items-center gap-1.5 text-[10px] tracking-[0.01em] text-tsl-blue transition-colors hover:text-tsl-white"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {relatedBuilders.map((other) => (
              <Link
                key={other.id}
                href={`/builders/${other.username}`}
                className="group flex items-center gap-4 rounded-[22px] border border-tsl-surface-border bg-tsl-surface-elevated p-4 transition-all duration-300 hover:-translate-y-1 hover:border-tsl-blue/60"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-tsl-surface">
                  <BuilderAvatar name={other.displayName} avatarUrl={other.avatarUrl} className="h-full w-full rounded-none" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold tracking-[-0.01em] text-tsl-white transition-colors group-hover:text-tsl-blue">
                    {other.displayName}
                  </p>
                  <p className="truncate text-[9px] tracking-[0.01em] text-tsl-grey">
                    {other.role} / {other.startupName}
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-tsl-grey transition-colors group-hover:text-tsl-blue" />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </main>
  );
}

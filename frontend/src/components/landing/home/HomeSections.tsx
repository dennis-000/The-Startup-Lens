import Link from "next/link";
import { ArrowUpRight, Clapperboard, MessageCircle, Play } from "lucide-react";
import SafeImage from "@/components/shared/SafeImage";
import BuilderAvatar from "@/components/shared/avatar/BuilderAvatar";
import type { Builder, Story } from "@/types";
import type { PublicStartup } from "@/lib/api/public";
import { WHATSAPP_CHANNEL_URL } from "@/lib/socials";

export function FeaturedCourageStory({ story }: { story?: Story }) {
  if (!story) return null;
  return (
    <section className="relative py-14 sm:py-20" aria-label="Featured story">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <p className="lens-eyebrow">Featured story · Latest episode</p>
        <Link
          href={`/stories/${story.slug}`}
          data-analytics-label={`Homepage featured story: ${story.title}`}
          className="group mt-5 grid overflow-hidden rounded-[2rem] bg-tsl-surface-elevated transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:grid-cols-12"
        >
          <div className="relative aspect-video overflow-hidden bg-tsl-surface lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
            <SafeImage src={story.coverImageUrl} alt="" fill priority unoptimized sizes="(max-width:1024px) 100vw, 60vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#BFE6FA] text-[#12202F] transition-transform group-hover:scale-105 motion-reduce:transition-none">
                <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
              </span>
            </span>
            <span className="absolute left-4 top-4 rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-bold text-[#12202F]">Watch the episode</span>
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-10 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-tsl-blue">Courage Patamia · CHAWP</p>
            <h2 className="font-inter text-3xl font-semibold leading-tight tracking-[-0.04em] text-tsl-white sm:text-4xl">{story.title}</h2>
            <p className="line-clamp-3 leading-relaxed text-tsl-white-soft/75">{story.excerpt}</p>
            <span className="inline-flex items-center gap-2 font-semibold text-tsl-blue">
              Watch + read the full story <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}

export function BuildersStartupsPreview({ builders, startups }: { builders: Builder[]; startups: PublicStartup[] }) {
  return (
    <section className="relative py-14 sm:py-20" aria-label="Builders and startups">
      <div className="mx-auto grid w-full max-w-container gap-10 px-6 sm:px-10 lg:grid-cols-2 lg:px-16 xl:px-20">
        <div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-inter text-2xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-3xl">Builders</h2>
            <Link href="/builders" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-tsl-blue">All builders <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-5 space-y-3">
            {builders.slice(0, 3).map((b) => (
              <Link key={b.id} href={`/builders/${b.username}`} className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:bg-white/[0.07]">
                <BuilderAvatar name={b.displayName} avatarUrl={b.avatarUrl} className="h-12 w-12 shrink-0 rounded-full" textClassName="text-sm" sizes="48px" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-tsl-white">{b.displayName}</span>
                  <span className="block truncate text-sm text-tsl-grey">{b.role}{b.city ? ` · ${b.city}` : ""}</span>
                </span>
              </Link>
            ))}
            {builders.length === 0 ? <p className="text-sm text-tsl-grey">Founding-cohort builders are joining now.</p> : null}
          </div>
        </div>
        <div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-inter text-2xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-3xl">Startups</h2>
            <Link href="/startups" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-tsl-blue">All startups <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {startups.slice(0, 4).map((s) => (
              <Link key={s.id} href={`/startups/${s.slug}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
                <span className="relative block aspect-[16/9] overflow-hidden bg-tsl-surface">
                  {s.coverImageUrl ? <SafeImage src={s.coverImageUrl} alt={`Illustrative ${s.category} image for ${s.name}`} fill unoptimized sizes="(max-width:640px) 100vw, 300px" className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" /> : null}
                  <span className="absolute left-3 top-3 rounded-full bg-[#BFE6FA] px-2.5 py-1 text-[11px] font-bold text-[#12202F]">{s.category}</span>
                </span>
                <span className="block p-4">
                  <span className="block truncate font-semibold text-tsl-white">{s.name}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-tsl-grey">{s.tagline}</span>
                  <span className="mt-2 block text-[11px] font-medium text-tsl-grey/80">Sourced from ecosystem · illustrative image</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServicesPortfolioCta() {
  return (
    <section className="lens-section-blue relative py-14 sm:py-20" aria-label="Services and portfolio">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="lens-eyebrow">Work with us</p>
            <h2 className="mt-4 font-inter text-3xl font-semibold leading-tight tracking-[-0.04em] text-tsl-white sm:text-5xl">
              We cover builders. <span className="lens-serif text-sky-100">We create the story.</span>
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-tsl-white-soft/75">
              Event coverage, documentary profiles, podcast episodes and Shorts — see the work we have actually made, then book coverage for your event or startup.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <Link href="/portfolio" data-analytics-label="Homepage portfolio CTA" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-3 font-semibold text-[#12202F]">
              <Clapperboard className="h-4 w-4" aria-hidden="true" /> See our portfolio
            </Link>
            <Link href="/discover" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 font-semibold text-white">
              Services &amp; prices
            </Link>
            <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" data-analytics-label="Homepage WhatsApp Channel" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-300/10 px-6 py-3 font-semibold text-emerald-100">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp Channel
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

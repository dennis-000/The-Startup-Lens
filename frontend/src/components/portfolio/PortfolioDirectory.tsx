"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, MapPin, Play, X } from "lucide-react";
import SafeImage from "@/components/shared/SafeImage";
import type { PortfolioItem } from "@/types";

const CATEGORIES = ["All", "Event coverage", "Documentary", "Podcast", "Photography", "Shorts/Reels", "Partnerships"] as const;

export default function PortfolioDirectory({ items }: { items: PortfolioItem[] }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [selected, setSelected] = useState<PortfolioItem | null>(null);
  const filtered = useMemo(
    () => (category === "All" ? items : items.filter((i) => i.category === category)),
    [items, category],
  );
  const caseStudies = items.filter((i) => i.featured).slice(0, 3);
  const series = items.filter((i) => ["Podcast", "Documentary"].includes(i.category));

  return (
    <>
      <section aria-label="Projects" className="mx-auto w-full max-w-container px-6 py-14 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="lens-eyebrow">Projects</p>
            <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">Tap a project to open it</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-tsl-grey">Real work only. As event coverage and partnerships are delivered, their case studies land here — no borrowed logos.</p>
        </div>
        <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter portfolio by category">
          {CATEGORIES.map((cat) => (
            <button key={cat} type="button" aria-pressed={category === cat} onClick={() => setCategory(cat)}
              className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors ${category === cat ? "bg-[#BFE6FA] font-bold text-[#12202F]" : "border border-white/15 text-white/75 hover:bg-white/[0.06] hover:text-white"}`}>
              {cat}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <p className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-tsl-grey">
            No {category} projects published yet — this part of the portfolio is growing. <Link href="/contact" className="font-semibold text-tsl-blue underline">Book the first one</Link>.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <button key={item.id} type="button" onClick={() => setSelected(item)}
                data-analytics-label={`Portfolio project open: ${item.title}`}
                className="group overflow-hidden rounded-[22px] border border-white/10 bg-tsl-surface-elevated text-left transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tsl-blue">
                <span className="relative block aspect-[16/10] overflow-hidden bg-tsl-surface">
                  <SafeImage src={item.imageUrl} alt="" fallbackLabel={item.title} fill unoptimized sizes="(max-width:640px) 100vw, (max-width:1280px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#BFE6FA] px-2.5 py-1 text-[11px] font-bold text-[#12202F]">{item.category}</span>
                  {item.videoUrl ? <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#12202F]/85 text-white"><Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" /></span> : null}
                </span>
                <span className="block p-4">
                  <span className="block font-display text-base font-bold leading-snug text-tsl-white group-hover:text-tsl-blue sm:text-lg">{item.title}</span>
                  <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-tsl-grey">{item.summary}</span>
                  <span className="mt-3 flex items-center justify-between text-xs text-tsl-grey">
                    <span>{item.clientName}</span><span>{item.location}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {caseStudies.length > 0 ? (
        <section aria-label="Case studies" className="lens-section-light py-14 sm:py-20">
          <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
            <p className="lens-eyebrow">Case studies</p>
            <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">What we delivered</h2>
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {caseStudies.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-[22px] border border-white/10 bg-white/[0.04]">
                  <div className="relative aspect-[16/9] overflow-hidden bg-tsl-surface">
                    <SafeImage src={item.imageUrl} alt="" fallbackLabel={item.title} fill unoptimized sizes="(max-width:1024px) 100vw, 33vw" className="object-cover" />
                  </div>
                  <div className="p-5">
                    <p className="flex items-center gap-1.5 text-xs text-tsl-grey"><MapPin className="h-3.5 w-3.5 text-tsl-blue" aria-hidden="true" />{item.location} · {item.clientName}</p>
                    <h3 className="mt-2 font-display text-lg font-bold leading-snug text-tsl-white">{item.title}</h3>
                    <ul className="mt-4 space-y-2">
                      {item.deliveredItems.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-sm text-tsl-white-soft/85"><Check className="mt-0.5 h-4 w-4 shrink-0 text-tsl-blue" aria-hidden="true" />{d}</li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => setSelected(item)} className="mt-5 inline-flex min-h-11 items-center gap-1 font-semibold text-tsl-blue">Open case study <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {series.length > 0 ? (
        <section aria-label="Original series" className="mx-auto w-full max-w-container px-6 py-14 sm:px-10 lg:px-16 xl:px-20">
          <p className="lens-eyebrow">Original series</p>
          <h2 className="mt-3 font-inter text-3xl font-semibold tracking-[-0.04em] text-tsl-white sm:text-4xl">The Startup Lens episodes</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {series.map((item) => (
              <Link key={item.id} href={item.storySlug ? `/stories/${item.storySlug}` : "/stories"} className="group overflow-hidden rounded-[22px] border border-white/10 bg-tsl-surface-elevated">
                <span className="relative block aspect-video overflow-hidden bg-tsl-surface">
                  <SafeImage src={item.imageUrl} alt="" fallbackLabel={item.title} fill unoptimized sizes="(max-width:640px) 100vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                  <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#BFE6FA] text-[#12202F]"><Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" /></span></span>
                </span>
                <span className="block p-4 font-display text-base font-bold leading-snug text-tsl-white group-hover:text-tsl-blue">{item.title}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={selected.title} onClick={() => setSelected(null)}>
          <div className="max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#0D1A2E] text-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-video overflow-hidden bg-tsl-surface">
              <SafeImage src={selected.imageUrl} alt="" fallbackLabel={selected.title} fill unoptimized sizes="768px" className="object-cover" />
              <button type="button" onClick={() => setSelected(null)} aria-label="Close project" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white"><X className="h-5 w-5" aria-hidden="true" /></button>
              <span className="absolute left-4 top-4 rounded-full bg-[#BFE6FA] px-3 py-1.5 text-xs font-bold text-[#12202F]">{selected.category}</span>
            </div>
            <div className="p-6 sm:p-8">
              <p className="flex items-center gap-1.5 text-sm text-white/60"><MapPin className="h-4 w-4 text-sky-300" aria-hidden="true" />{selected.location} · {selected.clientName}</p>
              <h3 className="mt-3 font-inter text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{selected.title}</h3>
              <p className="mt-3 leading-relaxed text-white/75">{selected.description || selected.summary}</p>
              {selected.deliveredItems.length > 0 ? (
                <>
                  <h4 className="mt-6 font-semibold">Delivered</h4>
                  <ul className="mt-3 space-y-2">
                    {selected.deliveredItems.map((d) => <li key={d} className="flex items-start gap-2 text-white/85"><Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />{d}</li>)}
                  </ul>
                </>
              ) : null}
              <div className="mt-7 flex flex-wrap gap-3">
                {selected.videoUrl ? <a href={selected.videoUrl} target="_blank" rel="noopener noreferrer" data-analytics-label={`Portfolio watch: ${selected.title}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#BFE6FA] px-5 py-2.5 font-semibold text-[#12202F]"><Play className="h-4 w-4 fill-current" aria-hidden="true" /> Watch</a> : null}
                {selected.storySlug ? <Link href={`/stories/${selected.storySlug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-semibold">Read the full story <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link> : null}
                <Link href="/discover" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-semibold">Book coverage like this</Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

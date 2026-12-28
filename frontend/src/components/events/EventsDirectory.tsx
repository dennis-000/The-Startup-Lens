"use client";

import { useMemo, useState } from "react";
import SafeImage from "@/components/shared/SafeImage";
import { Calendar, MapPin, ArrowUpRight, Search, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export type EventCategory =
  | "Demo Day"
  | "Workshop"
  | "Hackathon"
  | "Summit"
  | "Meetup"
  | "Live Showcase";

export interface EventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  country: string;
  type: "In-Person" | "Virtual";
  category: EventCategory;
  description: string;
  flyerUrl: string;
  sourceUrl?: string;
  registrationUrl: string;
  registrationPlatform: string;
  featured?: boolean;
}

const CATEGORY_FILTERS: readonly ("All" | EventCategory)[] = [
  "All",
  "Demo Day",
  "Workshop",
  "Hackathon",
  "Summit",
  "Meetup",
  "Live Showcase",
];

const FORMAT_FILTERS = ["All", "In-Person", "Virtual"] as const;

export default function EventsDirectory({ events }: { events: EventItem[] }) {
  const [category, setCategory] = useState<"All" | EventCategory>("All");
  const [format, setFormat] = useState<(typeof FORMAT_FILTERS)[number]>("All");
  const [country, setCountry] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const countries = useMemo(() => {
    const unique = Array.from(new Set(events.map((e) => e.country)));
    return ["All", ...unique];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      if (category !== "All" && event.category !== category) return false;
      if (format !== "All" && event.type !== format) return false;
      if (country !== "All" && event.country !== country) return false;
      if (
        q &&
        !`${event.title} ${event.location} ${event.country} ${event.category} ${event.description}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [events, category, format, country, searchQuery]);

  const hasActiveFilters =
    category !== "All" ||
    format !== "All" ||
    country !== "All" ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setCategory("All");
    setFormat("All");
    setCountry("All");
    setSearchQuery("");
  };

  const featuredEvent = !hasActiveFilters
    ? filteredEvents.find((e) => e.featured)
    : undefined;
  const gridEvents = featuredEvent
    ? filteredEvents.filter((e) => e.id !== featuredEvent.id)
    : filteredEvents;

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        {/* Search + Format + Country Row */}
        <div className="flex flex-col gap-4 border-b border-tsl-surface-border pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-tsl-grey" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events, cities, or topics..."
              aria-label="Search events"
              className="min-h-11 w-full rounded-full border border-tsl-grey/40 bg-tsl-black-soft py-2.5 pl-11 pr-4 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-tsl-surface-border bg-tsl-surface p-1">
              {FORMAT_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFormat(item)}
                  aria-pressed={format === item}
                  className={cn(
                    "min-h-11 rounded-full px-3.5 py-1.5 font-sans text-[11px] tracking-[0.01em] transition-colors",
                    format === item
                      ? "bg-tsl-blue text-tsl-black font-bold"
                      : "text-tsl-grey hover:text-tsl-white"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter by country"
              className="min-h-11 rounded-full border border-tsl-grey/40 bg-tsl-black-soft px-4 py-2 font-sans text-base sm:text-xs tracking-[0.01em] text-tsl-white focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Locations" : c}
                </option>
              ))}
            </select>

            <span aria-live="polite" className="inline-flex min-h-11 items-center rounded-full border border-tsl-blue/35 bg-tsl-blue/10 px-3.5 py-2 font-sans text-xs tracking-[0.01em] text-tsl-blue">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1 ? "event" : "events"}
            </span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_FILTERS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-11 rounded-full px-4 py-2 font-sans text-xs tracking-[0.01em] transition-colors",
                    active
                      ? "bg-tsl-blue text-tsl-black font-bold"
                      : "border border-tsl-surface-border bg-tsl-surface text-tsl-grey hover:border-tsl-blue hover:text-tsl-white"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center gap-1.5 px-2 font-sans text-xs tracking-[0.01em] text-tsl-grey hover:text-tsl-blue"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Featured Event */}
        {featuredEvent && (
          <article className="group mt-10 grid overflow-hidden rounded-[28px] border border-tsl-surface-border bg-tsl-surface-elevated transition-all duration-300 hover:border-tsl-blue/60 hover:shadow-[0_20px_50px_-20px_rgba(56,189,248,0.35)] lg:grid-cols-12">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-tsl-surface lg:col-span-5 lg:aspect-auto lg:min-h-[340px]">
              <SafeImage unoptimized
                src={featuredEvent.flyerUrl}
                alt={`${featuredEvent.title} official organiser image`}
                fallbackLabel={featuredEvent.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-tsl-blue px-3 py-1 font-sans text-[10px] font-bold tracking-[0.01em] text-tsl-black">
                Featured &middot; {featuredEvent.category}
              </span>
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
              <div>
                <span className="font-sans text-xs tracking-[0.01em] text-tsl-blue">
                  {featuredEvent.type} &middot; {featuredEvent.country}
                </span>
                <h2 className="mt-3 break-words font-display text-2xl font-bold tracking-tight text-tsl-white transition-colors group-hover:text-tsl-blue sm:text-4xl">
                  {featuredEvent.title}
                </h2>
                <p className="mt-4 font-inter text-base leading-relaxed text-tsl-white-soft">
                  {featuredEvent.description}
                </p>
                {featuredEvent.flyerUrl ? <p className="mt-3 text-xs text-tsl-grey">Image: official organiser page{featuredEvent.sourceUrl ? <> · <a className="underline" href={featuredEvent.sourceUrl} target="_blank" rel="noopener noreferrer">source</a></> : null}</p> : <p className="mt-3 text-xs text-tsl-grey">Official flyer to be added by the organiser.</p>}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-tsl-surface-border pt-6">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-xs text-tsl-grey">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-tsl-blue" />
                    {featuredEvent.date} &middot; {featuredEvent.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-tsl-blue" />
                    {featuredEvent.location}
                  </span>
                </div>

                <a
                  href={featuredEvent.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-11 rounded-full bg-tsl-blue px-5 py-3 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90"
                >
                  <span>Register on {featuredEvent.registrationPlatform}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </article>
        )}

        {/* Empty State or Grid */}
        {filteredEvents.length === 0 ? (
          <div className="mt-10 rounded-[24px] border border-tsl-surface-border bg-tsl-surface-elevated p-12 text-center">
            <p className="font-display text-xl font-bold text-tsl-white">
              No events match those filters
            </p>
            <p className="mt-2 font-inter text-sm text-tsl-grey">
              Try switching category, format, or clearing your search.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 min-h-11 rounded-full bg-tsl-blue px-5 py-3 font-display text-xs font-bold tracking-[0.01em] text-tsl-black"
            >
              Show all events
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {gridEvents.map((event) => (
              <article
                key={event.id}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-tsl-surface-border bg-tsl-surface-elevated transition-all duration-300 hover:border-tsl-blue/60 hover:shadow-[0_16px_40px_-18px_rgba(56,189,248,0.35)]"
              >
                <div className="relative aspect-[5/4] w-full overflow-hidden bg-tsl-surface">
                  <SafeImage unoptimized
                    src={event.flyerUrl}
                    alt={`${event.title} official organiser image`}
                    fallbackLabel={event.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-tsl-blue px-3 py-1 font-sans text-[10px] font-bold tracking-[0.01em] text-tsl-black">
                    {event.category}
                  </span>
                  <span className="absolute right-3.5 top-3.5 rounded-full bg-black/75 px-3 py-1 font-sans text-[10px] tracking-[0.01em] text-white backdrop-blur-sm">
                    {event.type}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="break-words font-display text-xl font-bold tracking-tight text-tsl-white transition-colors group-hover:text-tsl-blue">
                      {event.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 font-inter text-sm leading-relaxed text-tsl-white-soft">
                      {event.description}
                    </p>
                    {event.flyerUrl ? <p className="mt-2 text-[11px] text-tsl-grey">Image: official organiser page{event.sourceUrl ? <> · <a className="underline" href={event.sourceUrl} target="_blank" rel="noopener noreferrer">source</a></> : null}</p> : <p className="mt-2 text-[11px] text-tsl-grey">Official flyer to be added.</p>}
                  </div>

                  <div className="mt-6 space-y-4 border-t border-tsl-surface-border pt-4">
                    <div className="flex flex-col gap-1.5 font-sans text-xs text-tsl-grey">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-tsl-blue" />
                        {event.date} &middot; {event.time}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-tsl-blue" />
                        {event.location}
                      </span>
                    </div>

                    <a
                      href={event.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 min-h-11 rounded-full bg-tsl-blue px-4 py-3 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90"
                    >
                      <span>Register on {event.registrationPlatform}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

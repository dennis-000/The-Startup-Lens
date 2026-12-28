import Link from "next/link";
import { ArrowUpRight, Clapperboard, MessageCircle, Play } from "lucide-react";
import SafeImage from "@/components/shared/SafeImage";
import { WHATSAPP_CHANNEL_URL } from "@/lib/socials";
import type { FounderDrop } from "@/types";
import { isFounderDropShort, sortFounderDrops } from "@/lib/founderDrops";

export default function FounderDropsSection({ drops }: { drops: FounderDrop[] }) {
  const featured = sortFounderDrops(drops).slice(0, 3);
  return (
    <section aria-labelledby="founder-drops-heading" className="relative bg-[#0D1A2E] py-20 text-white sm:py-24">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-200">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
              Founder Drops
            </p>
            <h2 id="founder-drops-heading" className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl">
              Founder Drops — <span className="lens-serif text-sky-200">short founder clips.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              Think of a Founder Drop as the Short trailer for a longer conversation:
              the hard lesson, the turning point, or the line worth replaying.
              Watch the Short first, then continue to the full story or episode.
            </p>
            <ol className="mt-7 space-y-3 text-sm leading-relaxed text-white/75">
              <li><strong className="text-white">1. Watch the Short</strong> — the trailer for the conversation.</li>
              <li><strong className="text-white">2. Continue to full story</strong> — context, startup and episode.</li>
              <li><strong className="text-white">3. Follow or submit</strong> — join the channel or send your own build.</li>
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/founder-drops"
                data-analytics-label="Homepage Watch Founder Drops"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-3 text-sm font-bold text-[#12202F] transition hover:bg-white"
              >
                Watch Founder Drops
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-label="Homepage WhatsApp Channel"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-300/10 px-6 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-300/20"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp Channel
              </a>
            </div>
          </div>

          {featured.length ? (
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {featured.map((drop) => {
                const isShort = isFounderDropShort(drop);
                return (
                <article key={drop.id} className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045]">
                  <Link
                    href={`/founder-drops/${drop.slug}`}
                    aria-label={`Watch founder drop: ${drop.title}`}
                    data-analytics-label={`${isShort ? "Homepage Founder Drop Short" : "Homepage Founder Drop"}: ${drop.title}`}
                    className={`group relative block overflow-hidden bg-[#12202F] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300 ${isShort ? "aspect-[9/16] max-h-[460px] w-full" : "aspect-[4/3]"}`}
                  >
                    <SafeImage
                      unoptimized
                      src={drop.videoThumbnailUrl}
                      alt=""
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute bottom-4 left-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#BFE6FA] text-[#12202F]">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                    {drop.duration ? (
                      <span className="absolute bottom-4 right-4 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">
                        {drop.duration}
                      </span>
                    ) : null}
                  </Link>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-sky-300">{isShort ? "YouTube Short trailer" : "Short clip"}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug">
                      <Link href={`/founder-drops/${drop.slug}`} data-analytics-label={`Homepage Founder Drop title: ${drop.title}`} className="hover:text-sky-200">
                        {drop.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/65">“{drop.quote}”</p>
                    <p className="mt-4 text-sm font-medium text-white/80">{drop.founderName}</p>
                    <p className="text-xs text-white/50">{drop.founderRole} · {drop.startupName}</p>
                    {drop.storySlug ? (
                      <Link
                        href={`/stories/${drop.storySlug}`}
                        data-analytics-label={`Homepage Founder Drop continue to full story: ${drop.title}`}
                        className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-200 hover:underline"
                      >
                        Continue to full story <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.045] p-8">
              <h3 className="text-xl font-semibold">New drops are coming.</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                Follow the WhatsApp Channel to hear when the next founder clip lands.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

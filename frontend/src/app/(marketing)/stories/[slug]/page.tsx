import type { Metadata } from "next";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";
import ShareButton from "@/components/shared/ShareButton";
import { APP_URL } from "@/lib/site";
import { fetchPublicFounderDrops, fetchPublicStories, fetchPublicStoryBySlug } from "@/lib/api/public";
import VideoEmbed from "@/components/shared/VideoEmbed";
import Reveal from "@/components/shared/motion/Reveal";
import ReadingProgress from "@/components/stories/detail/progress/ReadingProgress";
import { isFounderDropShort, sortFounderDrops } from "@/lib/founderDrops";

interface StoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: StoryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = await fetchPublicStoryBySlug(slug);

  if (!story) {
    return {
      title: "Story Not Found | The Startup Lens",
    };
  }

  const title = `${story.title} | The Startup Lens`;

  return {
    title,
    alternates: { canonical: `/stories/${story.slug}` },
    description: story.excerpt,
    openGraph: {
      title,
      description: story.excerpt,
      url: `/stories/${story.slug}`,
      siteName: "The Startup Lens",
      type: "article",
      images: story.coverImageUrl
        ? [{ url: story.coverImageUrl, alt: story.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: story.excerpt,
      images: story.coverImageUrl ? [story.coverImageUrl] : undefined,
    },
  };
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
};

export default async function StoryDetailPage({ params }: StoryDetailPageProps) {
  const { slug } = await params;
  const [story, allStories, drops] = await Promise.all([fetchPublicStoryBySlug(slug), fetchPublicStories(), fetchPublicFounderDrops()]);

  if (!story) notFound();
  const relatedStories = allStories.filter((item) => item.slug !== story.slug).slice(0, 3);
  const trailerDrops = sortFounderDrops(
    drops.filter((drop) => drop.storySlug === story.slug && isFounderDropShort(drop)),
  ).slice(0, 3);
  const relatedDrops = sortFounderDrops(drops.filter((drop) => drop.storySlug === story.slug))
    .concat(sortFounderDrops(drops.filter((drop) => drop.storySlug !== story.slug)))
    .slice(0, 3);
  const videoUrl = story.videoUrl || (story.youtubeVideoId ? `https://www.youtube.com/watch?v=${story.youtubeVideoId}` : undefined);
  const takeaways = [story.excerpt, ...story.content.split(/\n{2,}/).map((x) => x.trim()).filter((x) => x && !x.startsWith("Sources:")).slice(1, 3)];

  const publishedDate = new Date(story.createdAt).toLocaleDateString(
    "en-US",
    DATE_FORMAT
  );
  const paragraphs = story.content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.excerpt,
    image: story.coverImageUrl,
    datePublished: story.createdAt,
    dateModified: story.updatedAt || story.createdAt,
    author: {
      "@type": "Person",
      name: story.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: "The Startup Lens",
      url: APP_URL,
    },
  };

  return (
    <main className="lens-theme-dark min-h-screen bg-tsl-black text-tsl-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <ReadingProgress />

      <div className="lens-page-shell lens-panel-light mx-auto w-full max-w-[1400px] px-6 pb-14 pt-32 sm:px-10 sm:pt-40 lg:px-16 xl:px-20">
        <article>
          <Reveal>
            <Link
              href="/stories"
              className="lens-btn lens-btn-secondary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to all stories
            </Link>
          </Reveal>

          <Reveal delay={0.06}>
            <header className="mt-8 border-b border-tsl-dark-grey/60 pb-8">
              <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.01em]">
                <span className="lens-chip">
                  {story.category} diary
                </span>
                <span className="flex items-center gap-1.5 text-tsl-blue">
                  <Clock className="h-3 w-3" />
                  {story.readingTime} min read
                </span>
                <span className="text-tsl-grey">{publishedDate}</span>
              </div>

              <h1 className="mt-6 max-w-5xl font-inter text-[clamp(2.2rem,4.8vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-tsl-white">
                {story.title}
              </h1>

              <p className="lens-serif mt-6 max-w-3xl text-xl leading-relaxed text-tsl-white-soft sm:text-2xl">
                {story.excerpt}
              </p>
            </header>
          </Reveal>

          {trailerDrops.length ? (
            <Reveal delay={0.08}>
              <section aria-label="Watch the trailer first" className="mt-10 rounded-[2rem] border border-white/10 bg-[#0D1A2E] p-6 text-white sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-sky-300">Founder Drops · Shorts</p>
                <h2 className="mt-2 font-display text-2xl font-semibold">Watch the trailer first</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
                  Start with a YouTube Short from this conversation, then continue to the full episode and story below.
                </p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {trailerDrops.map((drop) => (
                    <article key={drop.id} className="mx-auto w-full max-w-[280px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045]">
                      <VideoEmbed
                        videoUrl={drop.videoUrl}
                        thumbnailUrl={drop.videoThumbnailUrl}
                        title={drop.title}
                        variant="portrait"
                        analyticsLabel={`Story trailer Short play: ${drop.title}`}
                      />
                      <div className="p-5">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sky-300">Watch the Short</p>
                        <h3 className="mt-2 font-semibold leading-snug">{drop.title}</h3>
                        <p className="mt-2 text-sm text-white/60">{drop.founderName} · {drop.startupName}</p>
                        <Link
                          href={`/founder-drops/${drop.slug}`}
                          data-analytics-label={`Story trailer Founder Drop: ${drop.title}`}
                          className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-200 hover:underline"
                        >
                          Open Founder Drop <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </Reveal>
          ) : null}

          <Reveal delay={0.1}>
            {videoUrl ? (
              <section aria-label="Watch the conversation" className="mt-10">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-tsl-blue">Watch the conversation</p>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-tsl-white">{story.videoTitle || story.title}</h2>
                    <p className="mt-1 text-sm text-tsl-grey">{story.videoTitle?.includes("The Startup Lens episode") ? "A Startup Lens episode — press play when you are ready. No autoplay." : "Source video — press play when you are ready. No autoplay."}</p>
                  </div>
                  {(story.videoSourceUrl || videoUrl) && (
                    <a href={story.videoSourceUrl || videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-tsl-blue hover:underline">
                      Source <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <VideoEmbed autoplayMuted videoUrl={videoUrl} thumbnailUrl={story.coverImageUrl} title={story.videoTitle || story.title} analyticsLabel={`Story full video play: ${story.title}`} />
              </section>
            ) : (
              <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[2rem] bg-[#12202F] sm:aspect-[16/8]">
                {story.coverImageUrl?.trim() ? (
                  <SafeImage src={story.coverImageUrl} alt={story.title} fill priority unoptimized sizes="(max-width: 1280px) 100vw, 1200px" className="object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center px-8 text-center">
                    <p className="font-display text-3xl font-semibold text-white">{story.title}</p>
                    <p className="mt-3 max-w-xl text-sm text-sky-100/80">Video conversation coming soon. Read the story below and explore related founder drops.</p>
                  </div>
                )}
              </div>
            )}
          </Reveal>
        </article>
      </div>

      <section className="lens-section-light py-16 sm:py-24">
        <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-3">
              <aside className="space-y-8 rounded-[1.75rem] border border-tsl-surface-border bg-tsl-surface-elevated p-6 lg:sticky lg:top-28">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.01em] text-tsl-blue">
                    Written by
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[#12202F] font-semibold text-white">
                      {story.author.avatarUrl ? (
                      <SafeImage
                        src={story.author.avatarUrl}
                        alt={story.author.name}
                        fill
                        unoptimized
                        sizes="44px"
                        className="object-cover"
                      />
                      ) : (
                        <span aria-hidden="true">{story.author.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
                      )}
                    </div>
                    <div>
                      <p className="lens-serif text-lg text-tsl-white">
                        {story.author.name.includes("Dennis") ? <Link href="/dennis-asiedu" className="hover:underline">{story.author.name}</Link> : story.author.name}
                      </p>
                      <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                        {story.author.role}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px w-full bg-tsl-surface-border" />

                <div className="space-y-5">
                  <div>
                    <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                      Published
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-tsl-white-soft">
                      {publishedDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                      Reading time
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-tsl-white-soft">
                      {story.readingTime} minutes
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.01em] text-tsl-grey">
                      Filed under
                    </p>
                    <p className="mt-1.5 text-sm font-semibold capitalize text-tsl-blue">
                      {story.category}
                    </p>
                  </div>
                </div>

                <div className="h-px w-full bg-tsl-surface-border" />

                <ShareButton title={story.title} text={story.excerpt} />
              </aside>
            </Reveal>

            <Reveal className="lg:col-span-9" delay={0.08}>
              <div className="max-w-3xl space-y-7 font-inter text-lg leading-relaxed text-tsl-white-soft">
                {paragraphs.length > 0 ? (
                  paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className={
                        index === 0
                          ? "text-xl font-medium text-tsl-white sm:text-2xl"
                          : undefined
                      }
                    >
                      {paragraph.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/g).map((part, partIndex) => {
                        const match = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
                        return match ? (
                          <a key={partIndex} href={match[2]} target="_blank" rel="noopener noreferrer" className="text-tsl-blue underline underline-offset-4 hover:no-underline">
                            {match[1]}
                          </a>
                        ) : (
                          <span key={partIndex}>{part}</span>
                        );
                      })}
                    </p>
                  ))
                ) : (
                  <p className="text-tsl-grey">
                    This story does not have body content yet.
                  </p>
                )}

                <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-tsl-surface-border pt-6">
                  <Link
                    href="/stories"
                    className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.01em] text-tsl-grey transition-colors hover:text-tsl-blue"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    More stories from the build
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.01em] text-tsl-blue transition-colors hover:underline"
                  >
                    Document your build
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="lens-section-light pb-20">
        <div className="mx-auto grid w-full max-w-container gap-10 px-6 sm:px-10 lg:grid-cols-2 lg:px-16 xl:px-20">
          <div className="rounded-[1.75rem] border border-tsl-surface-border bg-tsl-surface-elevated p-7">
            <h2 className="font-display text-2xl font-semibold text-tsl-white">Key takeaways</h2>
            <ul className="mt-5 space-y-4 text-tsl-white-soft">
              {takeaways.map((item) => <li key={item} className="border-l-2 border-tsl-blue pl-4 leading-relaxed">{item}</li>)}
            </ul>
            {story.sourceUrl && <a href={story.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-1.5 font-bold text-tsl-blue hover:underline">Original source <ArrowUpRight className="h-4 w-4" /></a>}
          </div>
          <div className="rounded-[1.75rem] border border-tsl-surface-border bg-tsl-surface-elevated p-7">
            <h2 className="font-display text-2xl font-semibold text-tsl-white">Keep watching & reading</h2>
            <div className="mt-5 space-y-4">
              {relatedDrops.map((drop) => <Link key={drop.slug} href={`/founder-drops/${drop.slug}`} className="block rounded-2xl bg-white/[0.04] p-4 hover:bg-white/[0.08]"><span className="text-xs font-bold uppercase tracking-wide text-tsl-blue">Founder drop</span><span className="mt-1 block font-semibold text-tsl-white">{drop.title}</span><span className="text-sm text-tsl-grey">{drop.founderName} · {drop.startupName}</span></Link>)}
              {relatedStories.map((item) => <Link key={item.slug} href={`/stories/${item.slug}`} className="block rounded-2xl bg-white/[0.04] p-4 hover:bg-white/[0.08]"><span className="text-xs font-bold uppercase tracking-wide text-tsl-blue">Story</span><span className="mt-1 block font-semibold text-tsl-white">{item.title}</span></Link>)}
            </div>
            <Link href="/submit" className="mt-6 inline-flex items-center gap-2 rounded-full bg-tsl-blue px-5 py-3 font-bold text-tsl-black">Be featured on The Startup Lens <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}

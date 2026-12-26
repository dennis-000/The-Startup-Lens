import type { Metadata } from "next";
import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ArrowUpRight } from "lucide-react";
import VideoEmbed from "@/components/shared/VideoEmbed";
import { APP_URL } from "@/lib/site";
import {
  fetchPublicBuilders,
  fetchPublicFounderDropBySlug,
  fetchPublicFounderDrops,
} from "@/lib/api/public";

interface FounderDropPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: FounderDropPageProps): Promise<Metadata> {
  const { slug } = await params;
  const drop = await fetchPublicFounderDropBySlug(slug);

  if (!drop) {
    return {
      title: "Founder Drop Not Found | The Startup Lens",
    };
  }

  const title = `${drop.title} — ${drop.founderName} | The Startup Lens`;

  return {
    title,
    alternates: { canonical: `/founder-drops/${drop.slug}` },
    description: drop.quote,
    openGraph: {
      title,
      description: drop.quote,
      url: `/founder-drops/${drop.slug}`,
      siteName: "The Startup Lens",
      type: "article",
      images: drop.videoThumbnailUrl
        ? [{ url: drop.videoThumbnailUrl, alt: drop.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: drop.quote,
      images: drop.videoThumbnailUrl ? [drop.videoThumbnailUrl] : undefined,
    },
  };
}

export default async function FounderDropDetailPage({ params }: FounderDropPageProps) {
  const { slug } = await params;

  const [liveDrop, allDrops, builders] = await Promise.all([
    fetchPublicFounderDropBySlug(slug),
    fetchPublicFounderDrops(),
    fetchPublicBuilders(),
  ]);

  if (!liveDrop) notFound();

  const drop = liveDrop;
  const matchedBuilder = builders.find(
    (b) => b.displayName.toLowerCase() === drop.founderName.toLowerCase()
  );

  const relatedDrops = allDrops.filter((d) => d.id !== drop.id);

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: drop.title,
    description: drop.quote,
    thumbnailUrl: drop.videoThumbnailUrl,
    uploadDate: drop.createdAt,
    author: {
      "@type": "Person",
      name: drop.founderName,
    },
    publisher: {
      "@type": "Organization",
      name: "The Startup Lens",
      url: APP_URL,
    },
  };

  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />
      <div className="lens-panel lens-panel-dark mx-auto w-full max-w-5xl space-y-12 px-6 py-12 sm:px-10 sm:py-16">

        <Link
          href="/founder-drops"
          className="lens-btn lens-btn-secondary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all founder drops</span>
        </Link>

        <div className="space-y-6">
          <div className="flex items-center space-x-4 text-xs font-sans text-tsl-blue">
            <span className="lens-eyebrow">Founder drop · Raw lesson</span>
            <span className="flex items-center space-x-1.5 text-tsl-grey">
              <Clock className="w-3.5 h-3.5" />
              <span>{drop.duration}</span>
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-tsl-white leading-tight">
            {drop.title}
          </h1>

          <div className="flex items-center justify-between pt-6 border-t border-tsl-dark-grey">
            <div className="flex items-center space-x-4">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border border-tsl-dark-grey">
                {drop.avatarUrl ? <SafeImage unoptimized src={drop.avatarUrl} alt={drop.founderName} fill className="object-cover" /> : <span className="flex h-full items-center justify-center bg-[#12202F] font-semibold text-white" aria-hidden="true">{drop.founderName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>}
              </div>
              <div>
                <div className="lens-serif text-xl text-tsl-white">{drop.founderName}</div>
                <div className="text-xs font-sans text-tsl-grey">
                  {drop.founderRole} @ <span className="text-tsl-blue">{drop.startupName}</span>
                </div>
              </div>
            </div>

            {matchedBuilder && (
              <Link
                href={`/builders/${matchedBuilder.username}`}
                className="lens-btn lens-btn-secondary"
              >
                <span>View profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        <VideoEmbed videoUrl={drop.videoUrl} thumbnailUrl={drop.videoThumbnailUrl} title={drop.title} />

        <div className="surface-card p-8 sm:p-10 border-l-4 border-tsl-blue bg-tsl-surface/60 space-y-4">
          <div className="flex items-center space-x-2 text-xs font-sans text-tsl-blue tracking-[0.01em]">
            <span>From the source video</span>
          </div>
          <blockquote className="text-2xl leading-relaxed text-tsl-white sm:text-3xl">
            &ldquo;{drop.quote}&rdquo;
          </blockquote>
        </div>

        <div className="pt-12 border-t border-tsl-dark-grey/60 space-y-6">
          <h3 className="font-display text-xl font-bold tracking-tight text-tsl-white">
            More founder <span className="lens-serif lens-highlight">drops</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {relatedDrops.map((d) => (
              <Link
                key={d.id}
                href={`/founder-drops/${d.slug}`}
                className="surface-card p-5 border border-tsl-dark-grey hover:border-tsl-blue transition-colors group space-y-2"
              >
                <div className="text-xs font-sans text-tsl-blue">{d.duration} • {d.founderName}</div>
                <div className="font-display text-base font-bold text-tsl-white group-hover:text-tsl-blue transition-colors">
                  {d.title}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

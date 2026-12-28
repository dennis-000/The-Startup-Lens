import type { FounderDrop } from "../model/FounderDrop.js";

export type FounderDropRow = {
  id: string;
  title: string;
  slug: string;
  quote: string;
  founder_name: string;
  founder_role: string;
  startup_name: string;
  avatar_url: string;
  video_thumbnail_url: string;
  video_url: string | null;
  source_url?: string | null;
  story_slug?: string | null;
  startup_slug?: string | null;
  duration: string;
  sort_order?: number | null;
  created_at: Date;
};

export const mapFounderDropRow = (row: FounderDropRow): FounderDrop => {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    quote: row.quote,
    founderName: row.founder_name,
    founderRole: row.founder_role,
    startupName: row.startup_name,
    avatarUrl: row.avatar_url,
    videoThumbnailUrl: row.video_thumbnail_url,
    ...(row.video_url ? { videoUrl: row.video_url } : {}),
    ...(row.source_url ? { sourceUrl: row.source_url } : {}),
    storySlug: row.story_slug ?? "",
    startupSlug: row.startup_slug ?? "",
    duration: row.duration,
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at.toISOString(),
  };
};

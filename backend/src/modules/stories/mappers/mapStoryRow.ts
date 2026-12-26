import type { Story, StoryAuthor, StoryCategory } from "../model/Story.js";

export type StoryRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  youtube_video_id: string | null;
  video_url?: string | null;
  video_title?: string | null;
  video_source_url?: string | null;
  source_url?: string | null;
  author: StoryAuthor;
  category: StoryCategory;
  reading_time: number;
  featured: boolean;
  published: boolean;
  created_at: Date;
  updated_at: Date;
};

export const mapStoryRow = (row: StoryRow): Story => {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    coverImageUrl: row.cover_image_url,
    ...(row.youtube_video_id ? { youtubeVideoId: row.youtube_video_id } : {}),
    ...(row.video_url ? { videoUrl: row.video_url } : {}),
    ...(row.video_title ? { videoTitle: row.video_title } : {}),
    ...(row.video_source_url ? { videoSourceUrl: row.video_source_url } : {}),
    ...(row.source_url ? { sourceUrl: row.source_url } : {}),
    author: row.author,
    category: row.category,
    readingTime: row.reading_time,
    featured: row.featured,
    published: row.published,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
};

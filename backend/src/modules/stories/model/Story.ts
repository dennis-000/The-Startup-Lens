import type { IsoDateTimeString, Uuid } from "../../shared/model/Identity.js";

export const STORY_CATEGORIES = ["founder", "startup", "ecosystem", "insight"] as const;
export type StoryCategory = (typeof STORY_CATEGORIES)[number];

export type StoryAuthor = {
  name: string;
  avatarUrl: string;
  role: string;
};

export type Story = {
  id: Uuid;
  title: string;
  // URL-safe slug used by /stories/[slug].
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  youtubeVideoId?: string;
  videoUrl?: string;
  videoTitle?: string;
  videoSourceUrl?: string;
  sourceUrl?: string;
  author: StoryAuthor;
  category: StoryCategory;
  readingTime: number;
  featured: boolean;
  published: boolean;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
};

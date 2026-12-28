import type { IsoDateTimeString, Uuid } from "../../shared/model/Identity.js";

export type FounderDrop = {
  id: Uuid;
  title: string;
  // URL-safe slug used by /founder-drops/[slug].
  slug: string;
  quote: string;
  founderName: string;
  founderRole: string;
  startupName: string;
  avatarUrl: string;
  videoThumbnailUrl: string;
  videoUrl?: string;
  // External source of the clip (e.g. the original YouTube/podcast page).
  sourceUrl?: string;
  // Slug of the linked story page (/stories/[slug]); '' when unlinked.
  storySlug: string;
  // Slug of the linked startup page (/startups/[slug]); '' when unlinked.
  startupSlug: string;
  duration: string;
  sortOrder: number;
  createdAt: IsoDateTimeString;
};

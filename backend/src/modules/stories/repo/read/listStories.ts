import type pg from "pg";
import { mapStoryRow, type StoryRow } from "../../mappers/mapStoryRow.js";
import type { StoryCategory } from "../../model/Story.js";
import type { Story } from "../../model/Story.js";

export type ListStoriesFilters = {
  q?: string;
  category?: StoryCategory;
  featured?: boolean;
};

export const listStories = async (
  pool: pg.Pool,
  filters: ListStoriesFilters,
  limit: number,
  offset: number,
): Promise<{ stories: Story[]; total: number }> => {
  const result = await pool.query<StoryRow & { total_count: string }>(
    `SELECT id, title, slug, excerpt, content, cover_image_url,
            youtube_video_id, video_url, video_title, video_source_url, source_url, author, category, reading_time, featured,
            published, created_at, updated_at,
            COUNT(*) OVER() AS total_count
     FROM stories
     WHERE published = true
       AND ($1::text IS NULL OR title ILIKE '%' || $1 || '%'
         OR excerpt ILIKE '%' || $1 || '%')
       AND ($2::story_category IS NULL OR category = $2)
       AND ($3::boolean IS NULL OR featured = $3)
     ORDER BY featured DESC, created_at DESC
     LIMIT $4 OFFSET $5`,
    [filters.q ?? null, filters.category ?? null, filters.featured ?? null, limit, offset],
  );

  return {
    stories: result.rows.map(mapStoryRow),
    total: result.rows[0] ? Number(result.rows[0].total_count) : 0,
  };
};

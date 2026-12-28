import type pg from "pg";
import { mapFounderDropRow, type FounderDropRow } from "../../mappers/mapFounderDropRow.js";
import type { FounderDrop } from "../../model/FounderDrop.js";

export const listFounderDrops = async (
  pool: pg.Pool,
  q: string | undefined,
  limit: number,
  offset: number,
): Promise<{ drops: FounderDrop[]; total: number }> => {
  const result = await pool.query<FounderDropRow & { total_count: string }>(
    `SELECT id, title, slug, quote, founder_name, founder_role, startup_name,
            avatar_url, video_thumbnail_url, video_url, source_url, story_slug,
            startup_slug, duration, sort_order, created_at,
            COUNT(*) OVER() AS total_count
     FROM founder_drops
     WHERE published = true
       AND ($1::text IS NULL OR title ILIKE '%' || $1 || '%'
       OR founder_name ILIKE '%' || $1 || '%'
       OR startup_name ILIKE '%' || $1 || '%')
     ORDER BY featured DESC, sort_order DESC, created_at DESC
     LIMIT $2 OFFSET $3`,
    [q ?? null, limit, offset],
  );

  return {
    drops: result.rows.map(mapFounderDropRow),
    total: result.rows[0] ? Number(result.rows[0].total_count) : 0,
  };
};

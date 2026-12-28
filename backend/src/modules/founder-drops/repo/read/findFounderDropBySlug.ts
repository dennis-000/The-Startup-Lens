import type pg from "pg";
import { mapFounderDropRow, type FounderDropRow } from "../../mappers/mapFounderDropRow.js";
import type { FounderDrop } from "../../model/FounderDrop.js";

export const findFounderDropBySlug = async (
  pool: pg.Pool,
  slug: string,
): Promise<FounderDrop | null> => {
  const result = await pool.query<FounderDropRow>(
    `SELECT id, title, slug, quote, founder_name, founder_role, startup_name,
            avatar_url, video_thumbnail_url, video_url, source_url, story_slug,
            startup_slug, duration, sort_order, created_at
     FROM founder_drops
     WHERE slug = $1 AND published = true
     LIMIT 1`,
    [slug],
  );

  const row = result.rows[0];
  return row ? mapFounderDropRow(row) : null;
};

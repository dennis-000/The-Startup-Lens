import type pg from "pg";
import { mapEventRow, type EventRow } from "../../mappers/mapEventRow.js";
import type { EventCategory, EventType } from "../../model/Event.js";
import type { Event } from "../../model/Event.js";

export type ListEventsFilters = {
  q?: string;
  type?: EventType;
  category?: EventCategory;
  country?: string;
  featured?: boolean;
};

export const listEvents = async (
  pool: pg.Pool,
  filters: ListEventsFilters,
  limit: number,
  offset: number,
): Promise<{ events: Event[]; total: number }> => {
  const result = await pool.query<EventRow & { total_count: string }>(
    `SELECT id, title, date, time, location, country, type, category,
            description, flyer_url, source_url, registration_url, registration_platform,
            featured, created_at, COUNT(*) OVER() AS total_count
     FROM events
     WHERE published = true
       AND ($1::text IS NULL OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%')
       AND ($2::event_type IS NULL OR type = $2)
       AND ($3::event_category IS NULL OR category = $3)
       AND ($4::text IS NULL OR country ILIKE '%' || $4 || '%')
       AND ($5::boolean IS NULL OR featured = $5)
     ORDER BY featured DESC, created_at DESC
     LIMIT $6 OFFSET $7`,
    [
      filters.q ?? null,
      filters.type ?? null,
      filters.category ?? null,
      filters.country ?? null,
      filters.featured ?? null,
      limit,
      offset,
    ],
  );

  return {
    events: result.rows.map(mapEventRow),
    total: result.rows[0] ? Number(result.rows[0].total_count) : 0,
  };
};

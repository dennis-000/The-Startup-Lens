import type { Event, EventCategory, EventType } from "../model/Event.js";

export type EventRow = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  country: string;
  type: EventType;
  category: EventCategory;
  description: string;
  flyer_url: string;
  source_url?: string | null;
  registration_url: string;
  registration_platform: string;
  featured: boolean;
  created_at: Date;
};

export const mapEventRow = (row: EventRow): Event => {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    time: row.time,
    location: row.location,
    country: row.country,
    type: row.type,
    category: row.category,
    description: row.description,
    flyerUrl: row.flyer_url,
    sourceUrl: row.source_url ?? undefined,
    registrationUrl: row.registration_url,
    registrationPlatform: row.registration_platform,
    featured: row.featured,
    createdAt: row.created_at.toISOString(),
  };
};

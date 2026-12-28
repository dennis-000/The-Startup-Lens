import type { IsoDateTimeString } from "../../shared/model/Identity.js";

export const EVENT_TYPES = ["In-Person", "Virtual"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_CATEGORIES = [
  "Demo Day",
  "Workshop",
  "Hackathon",
  "Summit",
  "Meetup",
  "Live Showcase",
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export type Event = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  country: string;
  type: EventType;
  category: EventCategory;
  description: string;
  flyerUrl: string;
  sourceUrl?: string;
  registrationUrl: string;
  registrationPlatform: string;
  featured: boolean;
  createdAt?: IsoDateTimeString;
};

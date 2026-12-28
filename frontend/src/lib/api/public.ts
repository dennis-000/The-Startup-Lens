import { getApiBaseUrl, type ApiSuccessPayload } from "./client";
import type {
  Builder,
  FounderDrop,
  JourneyEntry,
  Startup,
  Story,
  PortfolioItem,
} from "@/types";
import type { EventItem } from "@/components/events/EventsDirectory";

export interface PublicStartup extends Startup {
  cheersCount?: number;
  needsRightNow?: string[];
  spotifyEpisodeUrl?: string;
  audioUrl?: string;
  status?: "pending" | "published";
}

async function serverGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${getApiBaseUrl()}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccessPayload<T>;
    return json.status === "success" ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchPublicBuilders(): Promise<Builder[]> {
  const data = await serverGet<{ builders: Builder[] }>("/builders?limit=50");
  return data?.builders ?? [];
}

export async function fetchPublicBuilderByUsername(
  username: string
): Promise<Builder | null> {
  const data = await serverGet<{ builder: Builder }>(
    `/builders/${encodeURIComponent(username)}`
  );
  return data?.builder ?? null;
}

export async function fetchPublicBuilderJourneys(
  username: string
): Promise<JourneyEntry[]> {
  const data = await serverGet<{ journeys: JourneyEntry[] }>(
    `/builders/${encodeURIComponent(username)}/journeys`
  );
  return data?.journeys ?? [];
}

export async function fetchPublicStartups(): Promise<PublicStartup[]> {
  const data = await serverGet<{ startups: PublicStartup[] }>(
    "/startups?limit=50"
  );
  return data?.startups ?? [];
}

export async function fetchPublicStartupBySlug(
  slug: string
): Promise<PublicStartup | null> {
  const data = await serverGet<{ startup: PublicStartup }>(
    `/startups/${encodeURIComponent(slug)}`
  );
  return data?.startup ?? null;
}

export async function fetchPublicStories(): Promise<Story[]> {
  const data = await serverGet<{ stories: Story[] }>("/stories?limit=50");
  return data?.stories ?? [];
}

export async function fetchPublicStoryBySlug(
  slug: string
): Promise<Story | null> {
  const data = await serverGet<{ story: Story }>(
    `/stories/${encodeURIComponent(slug)}`
  );
  return data?.story ?? null;
}

export async function fetchPublicFounderDrops(): Promise<FounderDrop[]> {
  const data = await serverGet<{ drops: FounderDrop[] }>(
    "/founder-drops?limit=50"
  );
  return data?.drops ?? [];
}

export async function fetchPublicFounderDropBySlug(
  slug: string
): Promise<FounderDrop | null> {
  const data = await serverGet<{ drop: FounderDrop }>(
    `/founder-drops/${encodeURIComponent(slug)}`
  );
  return data?.drop ?? null;
}

export async function fetchPublicEvents(): Promise<EventItem[]> {
  const data = await serverGet<{ events: EventItem[] }>("/events?limit=50");
  return data?.events ?? [];
}

export async function fetchPublicSiteContent(): Promise<Record<string, Record<string, unknown>>> {
  const data = await serverGet<{ content: Record<string, Record<string, unknown>> }>("/site-content");
  return data?.content ?? {};
}

export async function fetchPublicPortfolio(): Promise<PortfolioItem[]> {
  const data = await serverGet<{ items: PortfolioItem[] }>("/portfolio?limit=50");
  return data?.items ?? [];
}

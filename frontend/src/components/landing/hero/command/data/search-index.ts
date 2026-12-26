import type { Builder, FounderDrop, Story } from "@/types";
import type { PublicStartup } from "@/lib/api/public";

export interface CommandItem {
  id: string;
  title: string;
  meta: string;
  kind: string;
  href: string;
}

interface CommandSource {
  builders: Builder[];
  startups: PublicStartup[];
  stories: Story[];
  drops: FounderDrop[];
}

export function buildCommandItems({
  builders,
  startups,
  stories,
  drops,
}: CommandSource): CommandItem[] {
  const storyItems: CommandItem[] = stories.map((story) => ({
    id: `story-${story.id}`,
    title: story.title,
    meta: `${story.category} · ${story.readingTime} min read`,
    kind: "Story",
    href: `/stories/${story.slug}`,
  }));

  const builderItems: CommandItem[] = builders.map((builder) => ({
    id: `builder-${builder.id}`,
    title: builder.displayName,
    meta: `${builder.role} · ${builder.city ? `${builder.city}, ` : ""}${builder.country}`,
    kind: "Builder",
    href: `/builders/${builder.username}`,
  }));

  const startupItems: CommandItem[] = startups.map((startup) => ({
    id: `startup-${startup.id}`,
    title: startup.name,
    meta: [startup.category, startup.city, startup.stage]
      .filter(Boolean)
      .join(" · "),
    kind: "Startup",
    href: `/startups/${startup.slug}`,
  }));

  const dropItems: CommandItem[] = drops.map((drop) => ({
    id: `drop-${drop.id}`,
    title: drop.title,
    meta: drop.duration ? `${drop.founderName} · ${drop.duration}` : drop.founderName,
    kind: "Drop",
    href: `/founder-drops/${drop.slug}`,
  }));

  return [...startupItems, ...builderItems, ...storyItems, ...dropItems];
}

export const MAX_COMMAND_RESULTS = 5;
export const EMPTY_RESULTS_LABEL =
  "No signal on that frequency. Try a city, a founder, or a startup.";
export const COMMAND_PLACEHOLDER =
  "Search a builder, startup, story, or city...";

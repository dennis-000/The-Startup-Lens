import type { FounderDrop } from "@/types";

export function isFounderDropShort(drop: FounderDrop): boolean {
  return Boolean(
    drop.videoUrl?.includes("youtube.com/shorts/") ||
      drop.sourceUrl?.includes("youtube.com/shorts/") ||
      drop.duration?.toLowerCase() === "youtube short",
  );
}

/** Shorts trailers first (highest sortOrder first), then the remaining drops. */
export function sortFounderDrops(drops: FounderDrop[]): FounderDrop[] {
  return [...drops].sort((a, b) => {
    const shortDelta = Number(isFounderDropShort(b)) - Number(isFounderDropShort(a));
    if (shortDelta !== 0) return shortDelta;
    const orderDelta = (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
    if (orderDelta !== 0) return orderDelta;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

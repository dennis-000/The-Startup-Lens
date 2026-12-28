import type { MetadataRoute } from "next";
import {
  fetchPublicBuilders,
  fetchPublicFounderDrops,
  fetchPublicStartups,
  fetchPublicStories,
} from "@/lib/api/public";

const BASE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://the-startup-lens.vercel.app"
).replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [stories, builders, startups, founderDrops] = await Promise.all([
    fetchPublicStories(),
    fetchPublicBuilders(),
    fetchPublicStartups(),
    fetchPublicFounderDrops(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/stories`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/builders`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/startups`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/discover`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/founder-drops`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/portfolio`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/dennis-asiedu`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/links`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/events`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/community`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/submit`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const storyRoutes: MetadataRoute.Sitemap = stories
    .filter((story) => story.published)
    .map((story) => ({
      url: `${BASE_URL}/stories/${story.slug}`,
      lastModified: new Date(story.updatedAt || story.createdAt),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const builderRoutes: MetadataRoute.Sitemap = builders.map((builder) => ({
    url: `${BASE_URL}/builders/${builder.username}`,
    lastModified: new Date(builder.createdAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const startupRoutes: MetadataRoute.Sitemap = startups.map((startup) => ({
    url: `${BASE_URL}/startups/${startup.slug}`,
    lastModified: new Date(startup.updatedAt || startup.createdAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const founderDropRoutes: MetadataRoute.Sitemap = founderDrops.map((drop) => ({
    url: `${BASE_URL}/founder-drops/${drop.slug}`,
    lastModified: new Date(drop.createdAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...storyRoutes,
    ...builderRoutes,
    ...startupRoutes,
    ...founderDropRoutes,
  ];
}

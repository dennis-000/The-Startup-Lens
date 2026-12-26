import type pg from "pg";
import {
  lastDigestCampaign,
  listDigestDrops,
  listDigestEvents,
  listDigestStartups,
  listDigestStories,
  type DigestDrop,
  type DigestEvent,
  type DigestStartup,
  type DigestStory,
} from "./repo.js";
import { escapeHtml } from "./templates.js";

// ISO-8601 week key, e.g. "weekly-digest:2026-W52". The unique digest_key
// on the campaign row makes the weekly automation idempotent per week.
export const isoWeekKey = (date: Date): string => {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7; // Monday = 1 ... Sunday = 7
  d.setUTCDate(d.getUTCDate() + 4 - day); // Thursday of this week
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `weekly-digest:${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
};

export type DigestContent = {
  since: string;
  stories: DigestStory[];
  founderDrops: DigestDrop[];
  startups: DigestStartup[];
  events: DigestEvent[];
  totalItems: number;
};

const PER_SECTION_LIMIT = 5;

// Only content created since the previous digest campaign. For the very
// first digest, look back seven days so subscribers are not flooded with
// the whole archive.
export const collectDigestContent = async (
  pool: pg.Pool,
  now: Date,
): Promise<DigestContent> => {
  const last = await lastDigestCampaign(pool);
  const since = last
    ? new Date(last.createdAt)
    : new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const [stories, founderDrops, startups, events] = await Promise.all([
    listDigestStories(pool, since, PER_SECTION_LIMIT),
    listDigestDrops(pool, since, PER_SECTION_LIMIT),
    listDigestStartups(pool, since, PER_SECTION_LIMIT),
    listDigestEvents(pool, since, PER_SECTION_LIMIT),
  ]);
  return {
    since: since.toISOString(),
    stories,
    founderDrops,
    startups,
    events,
    totalItems: stories.length + founderDrops.length + startups.length + events.length,
  };
};

const section = (title: string, itemsHtml: string[]): string =>
  itemsHtml.length
    ? `<h2 style="margin:26px 0 10px;font-size:17px;color:#0f1f38;">${escapeHtml(title)}</h2>\n${itemsHtml.join("\n")}`
    : "";

const item = (url: string, title: string, blurb: string): string =>
  `<p style="margin:0 0 14px;line-height:1.6;"><a href="${escapeHtml(url)}" style="color:#2563eb;font-weight:bold;text-decoration:none;">${escapeHtml(title)}</a>${blurb ? `<br><span style="color:#334155;">${escapeHtml(blurb)}</span>` : ""}</p>`;

export const renderDigest = (
  appUrl: string,
  content: DigestContent,
  now: Date,
): { subject: string; preheader: string; bodyHtml: string; bodyText: string } => {
  const dateLabel = now.toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra",
  });
  const subject = `The Startup Lens weekly digest — ${dateLabel}`;
  const preheader = "New founder stories, drops, startups and events from The Startup Lens.";

  const storyItems = content.stories.map((story) =>
    item(`${appUrl}/stories/${story.slug}`, story.title, story.excerpt));
  const dropItems = content.founderDrops.map((drop) => {
    const url = drop.storySlug
      ? `${appUrl}/stories/${drop.storySlug}`
      : `${appUrl}/founder-drops/${drop.slug}`;
    const who = [drop.founderName, drop.startupName].filter(Boolean).join(" · ");
    return item(url, drop.title, [who, drop.quote].filter(Boolean).join(" — "));
  });
  const startupItems = content.startups.map((startup) =>
    item(`${appUrl}/startups/${startup.slug}`, startup.name, startup.tagline));
  const eventItems = content.events.map((event) =>
    item(
      event.registrationUrl || `${appUrl}/events`,
      event.title,
      [event.date, event.time, event.location].filter(Boolean).join(" · "),
    ));

  const bodyHtml = [
    `<p style="margin:0 0 6px;line-height:1.65;">Here is what is new on The Startup Lens this week.</p>`,
    section("New founder stories", storyItems),
    section("Founder drops", dropItems),
    section("Startups to watch", startupItems),
    section("Events worth showing up to", eventItems),
    `<p style="margin:26px 0 0;line-height:1.65;">Know a builder we should feature? Reply to this email and tell us.</p>`,
  ].filter(Boolean).join("\n");

  const textSection = (title: string, lines: string[]): string =>
    lines.length ? `\n${title}\n${lines.map((line) => `- ${line}`).join("\n")}\n` : "";
  const bodyText = [
    "Here is what is new on The Startup Lens this week.",
    textSection("New founder stories", content.stories.map(
      (s) => `${s.title} — ${appUrl}/stories/${s.slug}`)),
    textSection("Founder drops", content.founderDrops.map((d) => {
      const url = d.storySlug ? `${appUrl}/stories/${d.storySlug}` : `${appUrl}/founder-drops/${d.slug}`;
      return `${d.title} — ${url}`;
    })),
    textSection("Startups to watch", content.startups.map(
      (s) => `${s.name}: ${s.tagline} — ${appUrl}/startups/${s.slug}`)),
    textSection("Events worth showing up to", content.events.map(
      (e) => `${e.title} (${[e.date, e.location].filter(Boolean).join(", ")}) — ${e.registrationUrl || `${appUrl}/events`}`)),
    "\nKnow a builder we should feature? Reply to this email and tell us.",
  ].join("\n");

  return { subject, preheader, bodyHtml, bodyText };
};

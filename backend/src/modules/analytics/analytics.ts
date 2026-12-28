import { createHash } from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../config/auth/loadAuthConfig.js";
import { AppError } from "../../http/errors/AppError.js";
import { requireAdmin } from "../../http/middleware/auth/requireAdmin.js";
import { rateLimit } from "../../http/middleware/rateLimit.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";

export const ANALYTICS_EVENT_TYPES = [
  "page_view",
  "click",
  "video_play",
  "newsletter_subscribe_click",
] as const;
export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

export interface AnalyticsEventRow {
  event_type: AnalyticsEventType;
  path: string;
  label: string;
  target: string;
  referrer_host: string;
  referrer_path: string;
  device_type: string;
  browser: string;
  os: string;
  country_code: string | null;
  visitor_hash: string;
  session_hash: string;
  created_at: Date | string;
}

const BOT_RE = /bot|crawler|spider|crawling|headless|lighthouse|pagespeed|pingdom|uptime|monitor|preview|facebookexternalhit|slackbot|discordbot|telegrambot|whatsapp/i;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LONG_TOKEN_RE = /^[A-Za-z0-9_-]{32,}$/;

const cleanText = (value: unknown, max: number): string =>
  typeof value === "string"
    ? value.replace(EMAIL_RE, "[email]").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max)
    : "";

export function sanitizeAnalyticsPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let path = value.trim().split(/[?#]/)[0] ?? "";
  try { path = decodeURIComponent(path); } catch { return null; }
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || /[\u0000-\u001f\u007f]/.test(path)) return null;
  if (path.length > 200) path = path.slice(0, 200);
  const segments = path.split("/").filter(Boolean).map((segment) =>
    UUID_RE.test(segment) || LONG_TOKEN_RE.test(segment) ? ":id" : segment.replace(EMAIL_RE, "[email]"),
  );
  const normalized = `/${segments.join("/")}` || "/";
  if (normalized === "/admin" || normalized.startsWith("/admin/") || normalized === "/dashboard" || normalized.startsWith("/dashboard/")) return null;
  return normalized;
}

export function sanitizeAnalyticsTarget(value: unknown): string {
  const raw = cleanText(value, 240);
  if (!raw) return "";
  if (raw.startsWith("/")) return sanitizeAnalyticsPath(raw) ?? "";
  try {
    const url = new URL(raw);
    if (!["http:", "https:", "mailto:"].includes(url.protocol)) return "";
    if (url.protocol === "mailto:") return "mailto:";
    const path = sanitizeAnalyticsPath(url.pathname) ?? "/";
    return `${url.hostname.toLowerCase()}${path === "/" ? "" : path}`.slice(0, 200);
  } catch {
    return raw.replace(/[?#].*$/, "").slice(0, 160);
  }
}

export function sanitizeReferrer(value: unknown): { host: string; path: string } {
  if (typeof value !== "string" || !value.trim()) return { host: "", path: "" };
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return { host: "", path: "" };
    return {
      host: url.hostname.toLowerCase().slice(0, 120),
      path: sanitizeAnalyticsPath(url.pathname) ?? "",
    };
  } catch {
    return { host: "", path: "" };
  }
}

export function coarseUserAgent(userAgent: string): { deviceType: string; browser: string; os: string; isBot: boolean } {
  const ua = userAgent || "";
  const isBot = BOT_RE.test(ua);
  const deviceType = /ipad|tablet/i.test(ua) ? "tablet" : /mobile|iphone|android/i.test(ua) ? "mobile" : ua ? "desktop" : "unknown";
  const browser = /edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera" : /firefox/i.test(ua) ? "Firefox" : /chrome|crios/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "Other";
  const os = /iphone|ipad|ios/i.test(ua) ? "iOS" : /android/i.test(ua) ? "Android" : /windows/i.test(ua) ? "Windows" : /mac os|macintosh/i.test(ua) ? "macOS" : /linux/i.test(ua) ? "Linux" : "Other";
  return { deviceType, browser, os, isBot };
}

export function countryFromHeaders(headers: Request["headers"]): string | null {
  const candidates = [headers["cf-ipcountry"], headers["x-vercel-ip-country"], headers["x-country-code"]];
  for (const candidate of candidates) {
    const value = Array.isArray(candidate) ? candidate[0] : candidate;
    if (typeof value === "string" && /^[A-Za-z]{2}$/.test(value) && !["XX", "T1"].includes(value.toUpperCase())) {
      return value.toUpperCase();
    }
  }
  return null;
}

export const hashAnalyticsId = (secret: string, value: string): string =>
  createHash("sha256").update(`${secret}:${value}`).digest("hex");

export interface ParsedAnalyticsEvent {
  eventType: AnalyticsEventType;
  path: string;
  label: string;
  target: string;
  referrerHost: string;
  referrerPath: string;
  visitorId: string;
  sessionId: string;
}

export function parseAnalyticsEvent(body: Record<string, unknown>): ParsedAnalyticsEvent {
  const eventType = body.eventType;
  if (typeof eventType !== "string" || !(ANALYTICS_EVENT_TYPES as readonly string[]).includes(eventType)) {
    throw new AppError({ statusCode: 400, code: "ANALYTICS_EVENT_INVALID", message: "Unsupported analytics event type" });
  }
  const path = sanitizeAnalyticsPath(body.path);
  if (!path) {
    throw new AppError({ statusCode: 400, code: "ANALYTICS_PATH_INVALID", message: "A valid public path is required" });
  }
  const visitorId = cleanText(body.visitorId, 80);
  const sessionId = cleanText(body.sessionId, 80);
  if (visitorId.length < 8 || sessionId.length < 8) {
    throw new AppError({ statusCode: 400, code: "ANALYTICS_ID_INVALID", message: "Anonymous visitor and session IDs are required" });
  }
  const referrer = sanitizeReferrer(body.referrer);
  return {
    eventType: eventType as AnalyticsEventType,
    path,
    label: cleanText(body.label, 120),
    target: sanitizeAnalyticsTarget(body.target),
    referrerHost: referrer.host,
    referrerPath: referrer.path,
    visitorId,
    sessionId,
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;
export const ANALYTICS_RANGES = { "24h": DAY_MS, "7d": 7 * DAY_MS, "30d": 30 * DAY_MS, "90d": 90 * DAY_MS } as const;
export type AnalyticsRange = keyof typeof ANALYTICS_RANGES;

const dateOf = (row: AnalyticsEventRow) => new Date(row.created_at).getTime();
const unique = (rows: AnalyticsEventRow[], key: "visitor_hash" | "session_hash") => new Set(rows.map((r) => r[key])).size;
const countType = (rows: AnalyticsEventRow[], type: AnalyticsEventType) => rows.filter((r) => r.event_type === type).length;

function summary(rows: AnalyticsEventRow[]) {
  const pageviews = countType(rows, "page_view");
  const clicks = countType(rows, "click") + countType(rows, "newsletter_subscribe_click");
  const sessions = unique(rows, "session_hash");
  return {
    visitors: unique(rows, "visitor_hash"),
    sessions,
    pageviews,
    clicks,
    videoPlays: countType(rows, "video_play"),
    clickThroughRate: pageviews ? Number(((clicks / pageviews) * 100).toFixed(1)) : 0,
    pagesPerSession: sessions ? Number((pageviews / sessions).toFixed(2)) : 0,
  };
}

function topBy(rows: AnalyticsEventRow[], key: (row: AnalyticsEventRow) => string, limit = 10) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = key(row);
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

function splitBy(rows: AnalyticsEventRow[], key: (row: AnalyticsEventRow) => string) {
  const total = rows.length || 1;
  return topBy(rows, key, 12).map((item) => ({ ...item, share: Number(((item.count / total) * 100).toFixed(1)) }));
}

function series(rows: AnalyticsEventRow[], start: number, end: number, bucketMs: number) {
  const buckets: { start: string; visitors: number; pageviews: number; clicks: number }[] = [];
  for (let cursor = start; cursor < end; cursor += bucketMs) {
    const bucketRows = rows.filter((row) => dateOf(row) >= cursor && dateOf(row) < cursor + bucketMs);
    buckets.push({
      start: new Date(cursor).toISOString(),
      visitors: unique(bucketRows, "visitor_hash"),
      pageviews: countType(bucketRows, "page_view"),
      clicks: countType(bucketRows, "click") + countType(bucketRows, "newsletter_subscribe_click"),
    });
  }
  return buckets;
}

const delta = (current: number, previous: number) =>
  previous === 0 ? (current === 0 ? 0 : 100) : Number((((current - previous) / previous) * 100).toFixed(1));

export interface AnalyticsDbCounts {
  confirmedSubscribers: number;
  storySubmissions: number;
  builderSignups: number;
  userSignups: number;
}

export function aggregateAnalytics(
  allRows: AnalyticsEventRow[],
  range: AnalyticsRange,
  now = new Date(),
  dbCounts: AnalyticsDbCounts = { confirmedSubscribers: 0, storySubmissions: 0, builderSignups: 0, userSignups: 0 },
) {
  const end = now.getTime();
  const duration = ANALYTICS_RANGES[range];
  const start = end - duration;
  const previousStart = start - duration;
  const rows = allRows.filter((row) => dateOf(row) >= start && dateOf(row) <= end);
  const previousRows = allRows.filter((row) => dateOf(row) >= previousStart && dateOf(row) < start);
  const current = summary(rows);
  const previous = summary(previousRows);

  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const todayRows = allRows.filter((row) => dateOf(row) >= startOfToday && dateOf(row) <= end);
  const yesterdayRows = allRows.filter((row) => dateOf(row) >= startOfToday - DAY_MS && dateOf(row) < startOfToday);
  const last7Rows = allRows.filter((row) => dateOf(row) >= end - 7 * DAY_MS && dateOf(row) <= end);
  const previous7Rows = allRows.filter((row) => dateOf(row) >= end - 14 * DAY_MS && dateOf(row) < end - 7 * DAY_MS);
  const liveRows = rows.filter((row) => dateOf(row) >= end - 30 * 60 * 1000);

  const pageViews = rows.filter((row) => row.event_type === "page_view");
  const clicks = rows.filter((row) => row.event_type === "click" || row.event_type === "newsletter_subscribe_click");
  const contentViews = pageViews.filter((row) => /^\/(stories|founder-drops|startups|events|builders)\/[^/]+$/.test(row.path));
  const videoPlays = rows.filter((row) => row.event_type === "video_play");
  const contentMap = new Map<string, { path: string; views: number; videoPlays: number }>();
  for (const row of contentViews) {
    const item = contentMap.get(row.path) ?? { path: row.path, views: 0, videoPlays: 0 };
    item.views += 1;
    contentMap.set(row.path, item);
  }
  for (const row of videoPlays) {
    const path = row.target.startsWith("/") ? row.target : row.path;
    const item = contentMap.get(path) ?? { path, views: 0, videoPlays: 0 };
    item.videoPlays += 1;
    contentMap.set(path, item);
  }

  const storyDropViews = pageViews.filter((row) => /^\/(stories|founder-drops)(\/|$)/.test(row.path)).length;
  const newsletterClicks = rows.filter((row) =>
    row.event_type === "newsletter_subscribe_click" || /newsletter|subscribe/i.test(`${row.label} ${row.target}`),
  ).length;
  const submitClicks = clicks.filter((row) => row.target === "/submit" || /submit.*story/i.test(row.label)).length;
  const funnel = [
    { label: "Page views", count: current.pageviews },
    { label: "Story / Founder Drop views", count: storyDropViews },
    { label: "Video plays", count: current.videoPlays },
    { label: "Newsletter subscribe clicks", count: newsletterClicks },
    { label: "Confirmed subscribers", count: dbCounts.confirmedSubscribers },
    { label: "Submit story clicks", count: submitClicks },
    { label: "Story submissions", count: dbCounts.storySubmissions },
    { label: "Builder sign-ups", count: dbCounts.builderSignups },
  ].map((step, index, steps) => ({
    ...step,
    conversionFromPrevious: index === 0 || steps[index - 1]!.count === 0
      ? null
      : Number(((step.count / steps[index - 1]!.count) * 100).toFixed(1)),
  }));

  const topPages = topBy(pageViews, (row) => row.path);
  const topClicks = topBy(clicks, (row) => row.label || row.target || "Unlabelled click");
  const topReferrers = topBy(pageViews, (row) => row.referrer_host || "Direct / unknown");
  const devices = splitBy(pageViews, (row) => row.device_type || "unknown");
  const mobileShare = devices.find((item) => item.name === "mobile")?.share ?? 0;
  const bottleneck = funnel.slice(1)
    .filter((step) => step.conversionFromPrevious !== null)
    .sort((a, b) => (a.conversionFromPrevious ?? 100) - (b.conversionFromPrevious ?? 100))[0];

  const insights = rows.length === 0 ? [] : [
    topPages[0] ? { title: "Best page", detail: `${topPages[0].name} leads with ${topPages[0].count} page views.` } : null,
    topClicks[0] ? { title: "Best call to action", detail: `“${topClicks[0].name}” earned ${topClicks[0].count} clicks.` } : null,
    { title: "Mobile share", detail: `${mobileShare}% of page views came from mobile devices.` },
    topReferrers[0] ? { title: "Top referrer", detail: `${topReferrers[0].name} sent ${topReferrers[0].count} page views.` } : null,
    bottleneck ? { title: "Conversion bottleneck", detail: `${bottleneck.label} converted at ${bottleneck.conversionFromPrevious}% from the previous funnel step.` } : null,
  ].filter(Boolean);

  return {
    range,
    generatedAt: now.toISOString(),
    trackingStartedAt: allRows.length ? new Date(Math.min(...allRows.map(dateOf))).toISOString() : null,
    summary: current,
    previousSummary: previous,
    deltas: {
      visitors: delta(current.visitors, previous.visitors),
      sessions: delta(current.sessions, previous.sessions),
      pageviews: delta(current.pageviews, previous.pageviews),
      clicks: delta(current.clicks, previous.clicks),
      videoPlays: delta(current.videoPlays, previous.videoPlays),
    },
    today: summary(todayRows),
    yesterday: summary(yesterdayRows),
    last7Days: summary(last7Rows),
    previous7Days: summary(previous7Rows),
    live: { visitors: unique(liveRows, "visitor_hash"), pageviews: countType(liveRows, "page_view"), events: liveRows.length },
    series: series(rows, start, end, range === "24h" ? 60 * 60 * 1000 : DAY_MS),
    thirtyDayTrend: series(
      allRows.filter((row) => dateOf(row) >= end - 30 * DAY_MS),
      end - 30 * DAY_MS,
      end,
      DAY_MS,
    ),
    topPages,
    topClicks,
    topClickTargets: topBy(clicks, (row) => row.target),
    topReferrers,
    devices,
    browsers: splitBy(pageViews, (row) => row.browser || "Other"),
    operatingSystems: splitBy(pageViews, (row) => row.os || "Other"),
    countries: splitBy(pageViews.filter((row) => row.country_code), (row) => row.country_code ?? ""),
    funnel,
    dbCounts,
    contentLeaderboard: [...contentMap.values()]
      .sort((a, b) => b.views + b.videoPlays - (a.views + a.videoPlays))
      .slice(0, 12),
    insights,
    recentEvents: [...rows]
      .sort((a, b) => dateOf(b) - dateOf(a))
      .slice(0, 25)
      .map((row) => ({
        eventType: row.event_type,
        path: row.path,
        label: row.label,
        target: row.target,
        referrerHost: row.referrer_host,
        deviceType: row.device_type,
        browser: row.browser,
        countryCode: row.country_code,
        createdAt: new Date(row.created_at).toISOString(),
      })),
  };
}

export function createAnalyticsRoutes(pool: pg.Pool, auth: AuthConfig): Router {
  const router = Router();
  const limiter = rateLimit({ windowMs: 60 * 1000, max: 240 });

  router.post("/events", limiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dnt = req.headers.dnt === "1" || req.headers["sec-gpc"] === "1";
      const ua = coarseUserAgent(String(req.headers["user-agent"] ?? ""));
      if (dnt || ua.isBot) {
        res.status(202).json(successEnvelope({
          httpStatus: 202, message: "Analytics event ignored", data: { accepted: false }, code: "ANALYTICS_IGNORED", requestId: req.requestId,
        }));
        return;
      }
      const event = parseAnalyticsEvent(parseJsonObject(req.body));
      await pool.query(
        `INSERT INTO analytics_events
          (event_type, path, label, target, referrer_host, referrer_path, device_type, browser, os, country_code, visitor_hash, session_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [
          event.eventType, event.path, event.label, event.target, event.referrerHost, event.referrerPath,
          ua.deviceType, ua.browser, ua.os, countryFromHeaders(req.headers),
          hashAnalyticsId(auth.jwtSecret, event.visitorId),
          hashAnalyticsId(auth.jwtSecret, event.sessionId),
        ],
      );
      // Opportunistic retention cleanup keeps the launch table bounded without
      // a separate scheduler; analytics are retained for about 13 months.
      if (Math.random() < 0.01) {
        void pool.query("DELETE FROM analytics_events WHERE created_at < now() - interval '13 months'").catch(() => undefined);
      }
      res.status(202).json(successEnvelope({
        httpStatus: 202, message: "Analytics event recorded", data: { accepted: true }, code: "ANALYTICS_RECORDED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  return router;
}

export function createAnalyticsAdminRoutes(pool: pg.Pool, auth: AuthConfig): Router {
  const router = Router();
  router.use(requireAdmin(pool, auth));

  router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rangeParam = typeof req.query.range === "string" ? req.query.range : "7d";
      if (!(rangeParam in ANALYTICS_RANGES)) {
        throw new AppError({ statusCode: 400, code: "ANALYTICS_RANGE_INVALID", message: "Range must be 24h, 7d, 30d or 90d" });
      }
      const range = rangeParam as AnalyticsRange;
      const now = new Date();
      const start = new Date(now.getTime() - ANALYTICS_RANGES[range]);
      const fetchFrom = new Date(Math.min(
        now.getTime() - ANALYTICS_RANGES[range] * 2,
        now.getTime() - 30 * DAY_MS,
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - DAY_MS,
      ));
      const [eventsResult, countsResult] = await Promise.all([
        pool.query<AnalyticsEventRow>(
          `SELECT event_type, path, label, target, referrer_host, referrer_path,
                  device_type, browser, os, country_code, visitor_hash, session_hash, created_at
           FROM analytics_events
           WHERE created_at >= $1 AND created_at <= $2
           ORDER BY created_at ASC
           LIMIT 100000`,
          [fetchFrom, now],
        ),
        pool.query<{
          confirmed_subscribers: string;
          story_submissions: string;
          builder_signups: string;
          user_signups: string;
        }>(
          `SELECT
             (SELECT count(*) FROM newsletter_subscribers WHERE confirmed_at >= $1 AND confirmed_at <= $2) AS confirmed_subscribers,
             (SELECT count(*) FROM story_submissions WHERE created_at >= $1 AND created_at <= $2) AS story_submissions,
             (SELECT count(*) FROM builders WHERE created_at >= $1 AND created_at <= $2) AS builder_signups,
             (SELECT count(*) FROM users WHERE created_at >= $1 AND created_at <= $2) AS user_signups`,
          [start, now],
        ),
      ]);
      const counts = countsResult.rows[0];
      const data = aggregateAnalytics(eventsResult.rows, range, now, {
        confirmedSubscribers: Number(counts?.confirmed_subscribers ?? 0),
        storySubmissions: Number(counts?.story_submissions ?? 0),
        builderSignups: Number(counts?.builder_signups ?? 0),
        userSignups: Number(counts?.user_signups ?? 0),
      });
      res.json(successEnvelope({
        httpStatus: 200, message: "Analytics loaded", data, code: "ANALYTICS_OK", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  return router;
}

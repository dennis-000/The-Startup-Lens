import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, test } from "node:test";
import type pg from "pg";
import { createApp } from "../src/app/createApp.js";
import type { AuthConfig } from "../src/config/auth/loadAuthConfig.js";
import { signAccessToken } from "../src/modules/auth/token/signAccessToken.js";
import {
  aggregateAnalytics,
  coarseUserAgent,
  parseAnalyticsEvent,
  sanitizeAnalyticsPath,
  sanitizeAnalyticsTarget,
  sanitizeReferrer,
  type AnalyticsEventRow,
} from "../src/modules/analytics/analytics.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const auth: AuthConfig = {
  jwtSecret: "test-secret-at-least-32-characters-long",
  jwtCookieName: "tsl_access",
  jwtExpiresInSeconds: 3600,
  adminEmails: [],
  cookieSecure: false,
  cookieSameSite: "lax",
};

const inserted: unknown[][] = [];
const now = new Date();
const seeded: AnalyticsEventRow[] = [
  {
    event_type: "page_view", path: "/", label: "", target: "", referrer_host: "instagram.com", referrer_path: "/the.startuplens",
    device_type: "mobile", browser: "Chrome", os: "Android", country_code: "GH",
    visitor_hash: "v1", session_hash: "s1", created_at: new Date(now.getTime() - 10 * 60 * 1000),
  },
  {
    event_type: "page_view", path: "/founder-drops/episode-one", label: "", target: "", referrer_host: "", referrer_path: "",
    device_type: "mobile", browser: "Chrome", os: "Android", country_code: "GH",
    visitor_hash: "v1", session_hash: "s1", created_at: new Date(now.getTime() - 9 * 60 * 1000),
  },
  {
    event_type: "video_play", path: "/founder-drops/episode-one", label: "Play video: Episode One", target: "/founder-drops/episode-one",
    referrer_host: "", referrer_path: "", device_type: "mobile", browser: "Chrome", os: "Android", country_code: "GH",
    visitor_hash: "v1", session_hash: "s1", created_at: new Date(now.getTime() - 8 * 60 * 1000),
  },
  {
    event_type: "click", path: "/", label: "WhatsApp Channel", target: "whatsapp.com/channel/0029Vb7U01g3LdQbdsk6lJ0d",
    referrer_host: "", referrer_path: "", device_type: "desktop", browser: "Safari", os: "macOS", country_code: null,
    visitor_hash: "v2", session_hash: "s2", created_at: new Date(now.getTime() - 60 * 60 * 1000),
  },
];

const pool = {
  query: async (text: string, params: unknown[] = []) => {
    if (text.includes("FROM users") && text.includes("WHERE id = $1")) {
      return { rows: [{ id: ADMIN_ID, email: "admin@example.com", password_hash: null, display_name: "Admin", provider: "google", role: "admin", created_at: now }], rowCount: 1 };
    }
    if (text.includes("INSERT INTO analytics_events")) {
      inserted.push(params);
      return { rows: [], rowCount: 1 };
    }
    if (text.includes("FROM analytics_events")) return { rows: seeded, rowCount: seeded.length };
    if (text.includes("confirmed_subscribers")) {
      return { rows: [{ confirmed_subscribers: "2", story_submissions: "1", builder_signups: "1", user_signups: "3" }], rowCount: 1 };
    }
    if (text.includes("DELETE FROM analytics_events")) return { rows: [], rowCount: 0 };
    return { rows: [], rowCount: 0 };
  },
} as unknown as pg.Pool;

const app = createApp({
  env: { nodeEnv: "test", port: 0, corsOrigins: ["http://localhost:3000"] } as never,
  auth,
  pool,
});
const server = app.listen(0);
after(() => server.close());
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

test("analytics sanitization strips query strings, emails and token-like segments", () => {
  assert.equal(sanitizeAnalyticsPath("/newsletter/confirm?token=secret"), "/newsletter/confirm");
  assert.equal(sanitizeAnalyticsPath("/admin/dashboard"), null);
  assert.equal(sanitizeAnalyticsPath("/stories/123e4567-e89b-12d3-a456-426614174000"), "/stories/:id");
  assert.equal(sanitizeAnalyticsTarget("https://whatsapp.com/channel/abc?x=1"), "whatsapp.com/channel/abc");
  assert.deepEqual(sanitizeReferrer("https://www.instagram.com/the.startuplens/?igsh=secret"), {
    host: "www.instagram.com",
    path: "/the.startuplens",
  });
  const parsed = parseAnalyticsEvent({
    eventType: "click",
    path: "/?email=person@example.com",
    label: "Email person@example.com",
    target: "mailto:person@example.com",
    visitorId: "visitor-123456",
    sessionId: "session-123456",
  });
  assert.equal(parsed.label, "Email [email]");
  assert.equal(parsed.target, "mailto:");
  assert.throws(() => parseAnalyticsEvent({ eventType: "purchase", path: "/", visitorId: "visitor-123", sessionId: "session-123" }));
});

test("coarse user agent never needs the full string stored", () => {
  assert.deepEqual(coarseUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit Safari/604.1"), {
    deviceType: "mobile",
    browser: "Safari",
    os: "iOS",
    isBot: false,
  });
  assert.equal(coarseUserAgent("Googlebot/2.1").isBot, true);
});

test("public event endpoint hashes anonymous IDs and admin analytics requires auth", async () => {
  const response = await fetch(`${base}/api/analytics/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Safari/537.36", "cf-ipcountry": "GH" },
    body: JSON.stringify({
      eventType: "page_view",
      path: "/stories/example?token=secret",
      referrer: "https://instagram.com/the.startuplens?igsh=secret",
      visitorId: "raw-visitor-id-123",
      sessionId: "raw-session-id-123",
    }),
  });
  assert.equal(response.status, 202);
  assert.equal(inserted.length, 1);
  const params = inserted[0]!;
  assert.equal(params[1], "/stories/example");
  assert.equal(params[4], "instagram.com");
  assert.equal(params[9], "GH");
  assert.notEqual(params[10], "raw-visitor-id-123");
  assert.match(String(params[10]), /^[a-f0-9]{64}$/);
  assert.match(String(params[11]), /^[a-f0-9]{64}$/);

  const unauth = await fetch(`${base}/api/admin/analytics?range=7d`);
  assert.equal(unauth.status, 401);

  const token = signAccessToken({ sub: ADMIN_ID, role: "admin" }, auth);
  const admin = await fetch(`${base}/api/admin/analytics?range=7d`, {
    headers: { Cookie: `${auth.jwtCookieName}=${token}` },
  });
  assert.equal(admin.status, 200);
  const payload = await admin.json() as { data: ReturnType<typeof aggregateAnalytics> };
  assert.equal(payload.data.summary.visitors, 2);
  assert.equal(payload.data.summary.pageviews, 2);
  assert.equal(payload.data.summary.videoPlays, 1);
  assert.equal(payload.data.topClicks[0]?.name, "WhatsApp Channel");
  assert.equal(payload.data.dbCounts.confirmedSubscribers, 2);
  assert.equal(payload.data.contentLeaderboard[0]?.path, "/founder-drops/episode-one");
});

test("aggregation reports honest empty state", () => {
  const data = aggregateAnalytics([], "7d", now);
  assert.equal(data.summary.pageviews, 0);
  assert.equal(data.trackingStartedAt, null);
  assert.deepEqual(data.insights, []);
});

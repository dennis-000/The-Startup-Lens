import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, test } from "node:test";
import type pg from "pg";
import { createApp } from "../src/app/createApp.js";
import type { AuthConfig } from "../src/config/auth/loadAuthConfig.js";
import { signAccessToken } from "../src/modules/auth/token/signAccessToken.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const BUILDER_ID = "22222222-2222-4222-8222-222222222222";
const SUB_ID = "44444444-4444-4444-8444-444444444444";
const STORY_ID = "55555555-5555-4555-8555-555555555555";

const users = new Map([
  [ADMIN_ID, { id: ADMIN_ID, email: "admin@example.com", password_hash: null, display_name: "Admin", provider: "google", role: "admin", created_at: new Date() }],
  [BUILDER_ID, { id: BUILDER_ID, email: "builder@example.com", password_hash: null, display_name: "Builder", provider: "email", role: "builder", created_at: new Date() }],
]);
let submission: Record<string, unknown> | null = null;
const stories = new Map<string, Record<string, unknown>>();

const pool = {
  query: async (text: string, params: unknown[] = []) => {
    if (text.includes("FROM users") && text.includes("WHERE id = $1")) {
      const user = users.get(String(params[0]));
      return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
    }
    if (text.includes("INSERT INTO story_submissions")) {
      submission = {
        id: SUB_ID, title: params[0], founder_name: params[1], startup_name: params[2],
        category: params[3], excerpt: params[4], body: params[5], author_name: params[6],
        contact_email: params[7], city: params[8], country: params[9], website_url: params[10],
        source_url: params[11], video_url: params[12], cover_image_url: params[13],
        status: "pending", created_story_id: null, created_at: new Date(),
      };
      return { rows: [{ id: SUB_ID, status: "pending", created_at: new Date() }], rowCount: 1 };
    }
    if (text.includes("DELETE FROM story_submissions")) {
      const had = submission !== null;
      submission = null;
      return { rows: [], rowCount: had ? 1 : 0 };
    }
    if (text.includes("FROM story_submissions") && text.includes("WHERE id = $1")) {
      return { rows: submission ? [submission] : [], rowCount: submission ? 1 : 0 };
    }
    if (text.includes("FROM story_submissions")) {
      return { rows: submission ? [submission] : [], rowCount: submission ? 1 : 0 };
    }
    if (text.includes("SELECT 1 FROM stories WHERE slug")) {
      const clash = [...stories.values()].some((s) => s.slug === params[0]);
      return { rows: clash ? [{ "?column?": 1 }] : [], rowCount: clash ? 1 : 0 };
    }
    if (text.includes("INSERT INTO stories")) {
      const story = {
        id: STORY_ID, title: params[0], slug: params[1], excerpt: params[2], content: params[3],
        cover_image_url: params[4], youtube_video_id: params[5], video_url: params[6],
        published: params[12], featured: false,
      };
      stories.set(STORY_ID, story);
      return { rows: [story], rowCount: 1 };
    }
    if (text.includes("UPDATE story_submissions SET status = 'approved'")) {
      if (!submission || submission.created_story_id) return { rows: [], rowCount: 0 };
      submission = { ...submission, status: "approved", created_story_id: params[1] };
      return { rows: [submission], rowCount: 1 };
    }
    if (text.includes("UPDATE story_submissions SET")) {
      if (!submission || submission.created_story_id) return { rows: [], rowCount: 0 };
      // status is the last value when supplied by the moderation PATCH
      const status = params[params.length - 1];
      if (["pending", "reviewed", "rejected"].includes(String(status))) {
        submission = { ...submission, status };
      }
      return { rows: [submission], rowCount: 1 };
    }
    if (text.includes("DELETE FROM stories")) {
      stories.delete(String(params[0]));
      return { rows: [], rowCount: 1 };
    }
    if (text.includes("FROM stories")) {
      const published = [...stories.values()].filter((s) => s.published);
      return { rows: published.map((s) => ({ ...s, total_count: String(published.length) })), rowCount: published.length };
    }
    return { rows: [], rowCount: 0 };
  },
} as unknown as pg.Pool;

const auth: AuthConfig = {
  jwtSecret: "test-secret", jwtCookieName: "tsl_access", jwtExpiresInSeconds: 3600,
  cookieSecure: false, cookieSameSite: "lax", adminEmails: ["admin@example.com"],
};
const env = { port: 0, corsOrigins: ["http://localhost:3000"], nodeEnv: "test", databaseUrl: "postgres://unused" };
const server = createApp({ env, auth, pool }).listen(0);
await new Promise<void>((resolve) => server.once("listening", resolve));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
after(() => server.close());

const cookieFor = (id: string, role: "builder" | "admin" = "builder") =>
  `${auth.jwtCookieName}=${signAccessToken({ sub: id, role }, auth)}`;

const validBody = {
  title: "How we built a bakery between lectures",
  founderName: "Ama Serwaa", startupName: "Campus Crumb", category: "founder",
  excerpt: "A student bakery story.",
  body: "We started baking at dawn before lectures and learned pricing the hard way. ".repeat(6),
  authorName: "Ama Serwaa", contactEmail: "ama@example.com", city: "Accra", country: "Ghana",
  videoUrl: "https://youtu.be/h0_6TXB4D6w", consent: true,
};

test("public story submission is pending and not public; consent required", async () => {
  const noConsent = await fetch(`${base}/api/story-submissions`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...validBody, consent: false }),
  });
  assert.equal(noConsent.status, 400);

  const created = await fetch(`${base}/api/story-submissions`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validBody),
  });
  assert.equal(created.status, 201);
  const body = await created.json() as { data: { submission: { status: string } } };
  assert.equal(body.data.submission.status, "pending");
  assert.equal(stories.size, 0);
});

test("non-admin cannot moderate; admin approve publishes once only", async () => {
  const forbidden = await fetch(`${base}/api/admin/story-submissions`, {
    headers: { Cookie: cookieFor(BUILDER_ID) },
  });
  assert.equal(forbidden.status, 403);

  const list = await fetch(`${base}/api/admin/story-submissions?status=pending`, {
    headers: { Cookie: cookieFor(ADMIN_ID, "admin") },
  });
  assert.equal(list.status, 200);

  const approved = await fetch(`${base}/api/admin/story-submissions/${SUB_ID}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieFor(ADMIN_ID, "admin") },
    body: JSON.stringify({ publish: true }),
  });
  assert.equal(approved.status, 201);
  const data = await approved.json() as { data: { story: { slug: string; published: boolean; youtube_video_id: string } } };
  assert.equal(data.data.story.published, true);
  assert.equal(data.data.story.youtube_video_id, "h0_6TXB4D6w");
  assert.equal(stories.size, 1);

  const again = await fetch(`${base}/api/admin/story-submissions/${SUB_ID}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieFor(ADMIN_ID, "admin") },
    body: JSON.stringify({ publish: true }),
  });
  assert.equal(again.status, 409);
  assert.equal(stories.size, 1);
});

test("admin can reject and delete a submission", async () => {
  submission = { ...(submission as Record<string, unknown>), status: "pending", created_story_id: null };
  const rejected = await fetch(`${base}/api/admin/story-submissions/${SUB_ID}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieFor(ADMIN_ID, "admin") },
    body: JSON.stringify({ status: "rejected" }),
  });
  assert.equal(rejected.status, 200);
  const body = await rejected.json() as { data: { item: { status: string } } };
  assert.equal(body.data.item.status, "rejected");

  const deleted = await fetch(`${base}/api/admin/story-submissions/${SUB_ID}`, {
    method: "DELETE", headers: { Cookie: cookieFor(ADMIN_ID, "admin") },
  });
  assert.equal(deleted.status, 200);
  assert.equal(submission, null);
});

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import { after, test } from "node:test";
import type pg from "pg";
import { createApp } from "../src/app/createApp.js";
import type { AuthConfig } from "../src/config/auth/loadAuthConfig.js";
import { signAccessToken } from "../src/modules/auth/token/signAccessToken.js";
import {
  loadNewsletterConfig,
  type NewsletterConfig,
} from "../src/modules/newsletter/config.js";
import { createMailer, type Mailer, type OutgoingMail } from "../src/modules/newsletter/mailer.js";

// In-memory fake pool: implements just the SQL shapes the newsletter and
// founder-drop code issue, so the full HTTP flow runs without Postgres.
const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const BUILDER_ID = "22222222-2222-4222-8222-222222222222";
const DROP_ID = "33333333-3333-4333-8333-333333333333";

type Row = Record<string, unknown>;
const users = new Map<string, Row>([
  [ADMIN_ID, { id: ADMIN_ID, email: "admin@example.com", password_hash: null, display_name: "Admin", provider: "google", role: "admin", created_at: new Date() }],
  [BUILDER_ID, { id: BUILDER_ID, email: "builder@example.com", password_hash: null, display_name: "Builder", provider: "email", role: "builder", created_at: new Date() }],
]);
const subscribers = new Map<string, Row>(); // by email
const campaigns = new Map<string, Row>();
const deliveries: Row[] = [];
const drop: Row = {
  id: DROP_ID, title: "Episode drop", slug: "episode-built-a-bakery-in-college",
  quote: "q", founder_name: "The Startup Lens", founder_role: "Podcast episode",
  startup_name: "The Startup Lens", avatar_url: "", video_thumbnail_url: "https://example.com/t.jpg",
  video_url: "https://www.youtube.com/watch?v=h0_6TXB4D6w",
  source_url: "https://www.youtube.com/watch?v=h0_6TXB4D6w",
  story_slug: "built-a-bakery-in-college", startup_slug: "",
  duration: "", sort_order: 0, featured: true, published: true, created_at: new Date(), total_count: "1",
};
const digestStories: Row[] = [
  { title: "Fresh story", slug: "fresh-story", excerpt: "Just published", created_at: new Date() },
];

const subById = (id: string) => [...subscribers.values()].find((s) => s.id === id);
const counts = (rows: Row[], key: string) => {
  const map = new Map<string, number>();
  for (const row of rows) map.set(String(row[key]), (map.get(String(row[key])) ?? 0) + 1);
  return [...map.entries()].map(([k, count]) => ({ key: k, count: String(count) }));
};

const pool = {
  query: async (text: string, params: unknown[] = []) => {
    const done = (rows: Row[]) => ({ rows, rowCount: rows.length });

    if (text.includes("FROM users") && text.includes("WHERE id = $1")) {
      const user = users.get(String(params[0]));
      return done(user ? [user] : []);
    }

    // --- subscribers ---
    if (text.includes("INSERT INTO newsletter_subscribers")) {
      const [email, name, source, confirmHash, unsubHash] = params as string[];
      const existing = subscribers.get(email);
      if (existing?.status === "active") return done([]);
      const row: Row = existing ?? {
        id: randomUUID(), email, created_at: new Date(), confirmed_at: null,
      };
      Object.assign(row, {
        name: name || row.name || "", source, status: "pending",
        confirm_token_hash: confirmHash, unsubscribe_token_hash: unsubHash,
        unsubscribed_at: null, updated_at: new Date(),
      });
      subscribers.set(email, row);
      return done([{ ...row }]);
    }
    if (text.includes("UPDATE newsletter_subscribers") && text.includes("status = 'active'")) {
      const row = [...subscribers.values()].find(
        (s) => s.confirm_token_hash === params[0] && s.status === "pending",
      );
      if (!row) return done([]);
      Object.assign(row, {
        status: "active", confirmed_at: row.confirmed_at ?? new Date(),
        confirm_token_hash: null, unsubscribe_token_hash: params[1],
        unsubscribed_at: null, updated_at: new Date(),
      });
      return done([{ ...row }]);
    }
    if (text.includes("JOIN newsletter_deliveries")) {
      const delivery = deliveries.find((d) => d.unsubscribe_token_hash === params[0]);
      const row = delivery
        ? subById(String(delivery.subscriber_id)) ?? subscribers.get(String(delivery.email))
        : undefined;
      return done(row ? [{ ...row }] : []);
    }
    if (text.includes("UPDATE newsletter_subscribers") && text.includes("status = 'unsubscribed'")) {
      const row = subById(String(params[0]));
      if (!row) return done([]);
      Object.assign(row, {
        status: "unsubscribed", unsubscribed_at: row.unsubscribed_at ?? new Date(),
        confirm_token_hash: null, updated_at: new Date(),
      });
      return done([{ ...row }]);
    }
    if (text.includes("DELETE FROM newsletter_subscribers")) {
      const row = subById(String(params[0]));
      if (row) subscribers.delete(String(row.email));
      return done(row ? [row] : []);
    }
    if (text.includes("GROUP BY status") && text.includes("newsletter_subscribers")) {
      return done(counts([...subscribers.values()], "status"));
    }
    if (text.includes("FROM newsletter_subscribers") && !text.includes("INSERT INTO newsletter_deliveries")) {
      let rows = [...subscribers.values()];
      if (text.includes("WHERE email = $1")) rows = rows.filter((s) => s.email === params[0]);
      else if (text.includes("WHERE id = $1")) rows = rows.filter((s) => s.id === params[0]);
      else if (text.includes("WHERE unsubscribe_token_hash = $1")) {
        rows = rows.filter((s) => s.unsubscribe_token_hash === params[0]);
      } else {
        const [q, status] = params as (string | null)[];
        if (q) rows = rows.filter((s) => JSON.stringify(s).toLowerCase().includes(q.toLowerCase()));
        if (status) rows = rows.filter((s) => s.status === status);
      }
      const total = rows.length;
      if (text.includes("LIMIT $3")) {
        rows = rows.slice(Number(params[3]), Number(params[3]) + Number(params[2]));
      }
      return done(rows.map((r) => ({ ...r, total_count: String(total) })));
    }

    // --- campaigns ---
    if (text.includes("INSERT INTO newsletter_campaigns")) {
      const [subject, preheader, bodyHtml, bodyText, kind, status, digestKey, snapshot, createdBy] = params as (string | null)[];
      if (digestKey && [...campaigns.values()].some((c) => c.digest_key === digestKey)) {
        return done([]);
      }
      const row: Row = {
        id: randomUUID(), subject, preheader, body_html: bodyHtml, body_text: bodyText,
        kind, status, digest_key: digestKey, content_snapshot: snapshot,
        created_by: createdBy, queued_at: status === "queued" ? new Date() : null,
        sent_at: null, created_at: new Date(), updated_at: new Date(),
      };
      campaigns.set(String(row.id), row);
      return done([{ ...row }]);
    }
    if (text.includes("UPDATE newsletter_campaigns") && text.includes("status = $2")) {
      const row = campaigns.get(String(params[0]));
      if (!row) return done([]);
      row.status = params[1];
      if (params[1] === "queued") row.queued_at = row.queued_at ?? new Date();
      if (params[1] === "sent" || params[1] === "partially_sent") row.sent_at = row.sent_at ?? new Date();
      row.updated_at = new Date();
      return done([{ ...row }]);
    }
    if (text.includes("UPDATE newsletter_campaigns")) {
      const row = campaigns.get(String(params[0]));
      if (!row) return done([]);
      const assignments = [...text.matchAll(/(\w+) = \$\d+/g)].map((m) => m[1]);
      assignments.forEach((column, i) => { row[column] = params[i + 1]; });
      row.updated_at = new Date();
      return done([{ ...row }]);
    }
    if (text.includes("DELETE FROM newsletter_campaigns")) {
      const existed = campaigns.delete(String(params[0]));
      return { rows: [], rowCount: existed ? 1 : 0 };
    }
    if (text.includes("GROUP BY status") && text.includes("newsletter_campaigns")) {
      return done(counts([...campaigns.values()], "status"));
    }
    if (text.includes("FROM newsletter_campaigns")) {
      let rows = [...campaigns.values()];
      if (text.includes("WHERE digest_key = $1")) rows = rows.filter((c) => c.digest_key === params[0]);
      else if (text.includes("WHERE id = $1")) rows = rows.filter((c) => c.id === params[0]);
      else if (text.includes("kind = 'weekly_digest'")) {
        rows = rows.filter((c) => c.kind === "weekly_digest")
          .sort((a, b) => Number(b.created_at) - Number(a.created_at)).slice(0, 1);
      } else {
        const [status, kind] = params as (string | null)[];
        if (status) rows = rows.filter((c) => c.status === status);
        if (kind) rows = rows.filter((c) => c.kind === kind);
        const total = rows.length;
        rows = rows.slice(Number(params[3]), Number(params[3]) + Number(params[2]));
        return done(rows.map((c) => {
          const own = deliveries.filter((d) => d.campaign_id === c.id);
          const by = (s: string) => String(own.filter((d) => d.status === s).length);
          return {
            ...c, total_count: String(total), delivery_total: String(own.length),
            delivery_queued: by("queued"), delivery_sending: by("sending"),
            delivery_sent: by("sent"), delivery_failed: by("failed"),
            delivery_skipped: by("skipped"),
          };
        }));
      }
      return done(rows.map((r) => ({ ...r })));
    }

    // --- deliveries ---
    if (text.includes("INSERT INTO newsletter_deliveries")) {
      const created: Row[] = [];
      for (const sub of subscribers.values()) {
        if (sub.status !== "active") continue;
        if (deliveries.some((d) => d.campaign_id === params[0] && d.email === sub.email)) continue;
        const row: Row = {
          id: randomUUID(), campaign_id: params[0], subscriber_id: sub.id,
          email: sub.email, status: "queued", attempts: 0, last_error: null,
          provider_message_id: null, unsubscribe_token_hash: null,
          queued_at: new Date(), sent_at: null, created_at: new Date(), updated_at: new Date(),
        };
        deliveries.push(row);
        created.push({ id: row.id });
      }
      return done(created);
    }
    if (text.includes("UPDATE newsletter_deliveries")) {
      if (text.includes("status = 'queued'")) {
        const rows = deliveries.filter((d) => d.campaign_id === params[0] && d.status === "failed");
        rows.forEach((d) => { d.status = "queued"; });
        return done(rows.map((d) => ({ id: d.id })));
      }
      const row = deliveries.find((d) => d.id === params[0]);
      if (!row) return done([]);
      if (text.includes("status = 'sending'")) {
        row.status = "sending";
        row.attempts = Number(row.attempts) + 1;
        row.unsubscribe_token_hash = params[1];
      } else if (text.includes("status = 'sent'")) {
        row.status = "sent"; row.sent_at = new Date(); row.provider_message_id = params[1];
      } else if (text.includes("status = 'failed'")) {
        row.status = "failed"; row.last_error = params[1];
      } else if (text.includes("status = 'skipped'")) {
        row.status = "skipped"; row.last_error = params[1];
      }
      row.updated_at = new Date();
      return done([{ ...row }]);
    }
    if (text.includes("GROUP BY status") && text.includes("newsletter_deliveries")) {
      const rows = text.includes("campaign_id = $1")
        ? deliveries.filter((d) => d.campaign_id === params[0])
        : deliveries;
      return done(counts(rows, "status"));
    }
    if (text.includes("FROM newsletter_deliveries")) {
      let rows = [...deliveries];
      if (text.includes("d.status = 'queued'")) {
        rows = rows.filter((d) => d.campaign_id === params[0] && d.status === "queued")
          .slice(0, Number(params[1]));
        return done(rows.map((d) => {
          const sub = subById(String(d.subscriber_id));
          return { ...d, subscriber_name: sub?.name ?? "", subscriber_status: sub?.status };
        }));
      }
      const [campaignId, status] = params as (string | null)[];
      if (campaignId) rows = rows.filter((d) => d.campaign_id === campaignId);
      if (status) rows = rows.filter((d) => d.status === status);
      const total = rows.length;
      rows = rows.slice(Number(params[3]), Number(params[3]) + Number(params[2]));
      return done(rows.map((d) => ({
        ...d, subscriber_name: subById(String(d.subscriber_id))?.name ?? "",
        total_count: String(total),
      })));
    }

    // --- digest content + founder drops ---
    if (text.includes("FROM stories") && text.includes("created_at > $1")) {
      return done(digestStories.filter((s) => Number(s.created_at) > Number(params[0])));
    }
    if (text.includes("FROM founder_drops") && text.includes("created_at > $1")) return done([]);
    if (text.includes("FROM startups") && text.includes("created_at > $1")) return done([]);
    if (text.includes("FROM events") && text.includes("created_at > $1")) return done([]);
    if (text.includes("UPDATE founder_drops")) {
      const assignments = [...text.matchAll(/(\w+) = \$\d+/g)].map((m) => m[1]);
      assignments.forEach((column, i) => { drop[column] = params[i + 1]; });
      return done([{ ...drop }]);
    }
    if (text.includes("FROM founder_drops")) return done([{ ...drop }]);

    return done([]);
  },
} as unknown as pg.Pool;

const sentMail: OutgoingMail[] = [];
const mailer: Mailer = {
  configured: true,
  provider: "gmail-api",
  from: "The Startup Lens <thestartuplens1@gmail.com>",
  fromEmail: "thestartuplens1@gmail.com",
  replyTo: "thestartuplens1@gmail.com",
  appUrl: "https://the-startup-lens-bice.vercel.app",
  sendMail: async (mail) => {
    sentMail.push(mail);
    return { sent: true, messageId: `msg-${sentMail.length}` };
  },
};
const config: NewsletterConfig = {
  appUrl: "https://the-startup-lens-bice.vercel.app",
  apiUrl: "https://the-startup-lens-api.onrender.com",
  gmailSenderEmail: "thestartuplens1@gmail.com",
  gmailFromName: "The Startup Lens",
  smtpPort: 587, smtpSecure: false,
  from: mailer.from, fromEmail: mailer.fromEmail,
  replyTo: mailer.replyTo, cronSecret: "test-cron-secret",
};
const auth: AuthConfig = {
  jwtSecret: "test-secret", jwtCookieName: "tsl_access",
  jwtExpiresInSeconds: 3600, cookieSecure: false,
  cookieSameSite: "lax", adminEmails: [],
};
const env = { port: 0, corsOrigins: ["http://localhost:3000"], nodeEnv: "test", databaseUrl: "postgres://unused" };
const server = createApp({ env, auth, pool, newsletter: { config, mailer } }).listen(0);
await new Promise<void>((resolve) => server.once("listening", resolve));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
after(() => server.close());

const cookieFor = (id: string, role: "builder" | "admin" = "builder") =>
  `${auth.jwtCookieName}=${signAccessToken({ sub: id, role }, auth)}`;
const adminHeaders = { "Content-Type": "application/json", Cookie: cookieFor(ADMIN_ID, "admin") };
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
const tokenFrom = (mail: OutgoingMail, kind: "confirm" | "unsubscribe"): string => {
  const match = mail.text.match(new RegExp(`/newsletter/${kind}\\?token=([A-Za-z0-9_-]+)`));
  assert.ok(match, `expected ${kind} token in email`);
  return match[1];
};

test("mailer defaults to the official inbox and never fakes a send without a provider", async () => {
  const defaults = loadNewsletterConfig({});
  assert.equal(defaults.appUrl, "https://the-startup-lens-bice.vercel.app");
  assert.equal(defaults.replyTo, "thestartuplens1@gmail.com");
  assert.match(defaults.from, /thestartuplens1@gmail\.com/);
  const unconfigured = createMailer(defaults);
  assert.equal(unconfigured.configured, false);
  assert.equal(unconfigured.provider, "none");
  assert.equal(unconfigured.fromEmail, "thestartuplens1@gmail.com");
  await assert.rejects(
    unconfigured.sendMail({ to: "a@example.com", subject: "s", html: "h", text: "t" }),
    /not configured/,
  );
});


test("Gmail API is preferred, refreshes once, and sends RFC5322 MIME over HTTPS", async () => {
  const gmailConfig = loadNewsletterConfig({
    GMAIL_CLIENT_ID: "client-id",
    GMAIL_CLIENT_SECRET: "client-secret-value",
    GMAIL_REFRESH_TOKEN: "refresh-token-value",
    SMTP_HOST: "smtp.gmail.com",
    SMTP_USER: "thestartuplens1@gmail.com",
    SMTP_PASS: "smtp-password-value",
  });
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl = (async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = String(input);
    calls.push({ url, init });
    if (url === "https://oauth2.googleapis.com/token") {
      const body = init.body as URLSearchParams;
      assert.equal(body.get("grant_type"), "refresh_token");
      assert.equal(body.get("client_id"), "client-id");
      assert.equal(body.get("client_secret"), "client-secret-value");
      assert.equal(body.get("refresh_token"), "refresh-token-value");
      return Response.json({ access_token: "access-token-value", expires_in: 3600 });
    }
    assert.equal(
      url,
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    );
    assert.equal(
      (init.headers as Record<string, string>).Authorization,
      "Bearer access-token-value",
    );
    return Response.json({ id: "gmail-message-1" });
  }) as typeof fetch;

  const gmailMailer = createMailer(gmailConfig, { fetchImpl });
  assert.equal(gmailMailer.configured, true);
  assert.equal(gmailMailer.provider, "gmail-api");
  assert.equal(gmailMailer.fromEmail, "thestartuplens1@gmail.com");

  const mail = {
    to: "ama@example.com",
    subject: "Builders — weekly digest",
    text: "Hello Ama,\n\nShip it.",
    html: "<p>Hello Ama,</p><p>Ship it.</p>",
    unsubscribeUrl: "https://example.com/newsletter/unsubscribe?token=abc",
    listUnsubscribeUrl: "https://api.example.com/api/newsletter/unsubscribe?token=abc",
  };
  assert.deepEqual(await gmailMailer.sendMail(mail), {
    sent: true,
    messageId: "gmail-message-1",
  });
  await gmailMailer.sendMail(mail);

  // One token refresh is cached across both sends.
  assert.equal(calls.filter((call) => call.url.includes("oauth2")).length, 1);
  assert.equal(calls.filter((call) => call.url.includes("messages/send")).length, 2);

  const payload = JSON.parse(String(calls[1].init.body)) as { raw: string };
  const mime = Buffer.from(payload.raw, "base64url").toString("utf8");
  assert.match(mime, /From: The Startup Lens <thestartuplens1@gmail\.com>/);
  assert.match(mime, /To: ama@example\.com/);
  assert.match(mime, /Reply-To: thestartuplens1@gmail\.com/);
  assert.match(mime, /Subject: =\?UTF-8\?B\?/);
  assert.match(mime, /Content-Type: multipart\/alternative; boundary=/);
  assert.match(mime, /List-Unsubscribe: <https:\/\/api\.example\.com/);
  assert.match(mime, /List-Unsubscribe-Post: List-Unsubscribe=One-Click/);
  const decodedParts = [...mime.matchAll(/\r\n\r\n([A-Za-z0-9+/=\r\n]+)(?=\r\n--)/g)]
    .map((match) => Buffer.from(match[1].replace(/\s/g, ""), "base64").toString("utf8"));
  assert.ok(decodedParts.includes(mail.text));
  assert.ok(decodedParts.includes(mail.html));
});

test("partial Gmail settings do not fall back to SMTP; complete SMTP is fallback", async () => {
  const partial = createMailer(loadNewsletterConfig({
    GMAIL_CLIENT_ID: "only-client-id",
    SMTP_HOST: "smtp.gmail.com",
    SMTP_USER: "thestartuplens1@gmail.com",
    SMTP_PASS: "smtp-password-value",
  }));
  assert.equal(partial.provider, "gmail-api");
  assert.equal(partial.configured, false);
  await assert.rejects(
    partial.sendMail({ to: "a@example.com", subject: "s", html: "h", text: "t" }),
    /GMAIL_CLIENT_ID\/GMAIL_CLIENT_SECRET\/GMAIL_REFRESH_TOKEN/,
  );

  const smtp = createMailer(loadNewsletterConfig({
    SMTP_HOST: "smtp.example.com",
    SMTP_USER: "thestartuplens1@gmail.com",
    SMTP_PASS: "smtp-password-value",
  }));
  assert.equal(smtp.provider, "smtp");
  assert.equal(smtp.configured, true);
});

test("Gmail API errors are sanitized and never leak credentials", async () => {
  const gmailConfig = loadNewsletterConfig({
    GMAIL_CLIENT_ID: "client-id",
    GMAIL_CLIENT_SECRET: "client-secret-value",
    GMAIL_REFRESH_TOKEN: "refresh-token-value",
  });
  const fetchImpl = (async () =>
    Response.json(
      {
        error: "invalid_grant",
        error_description:
          "refresh-token-value and client-secret-value were rejected",
      },
      { status: 400 },
    )) as typeof fetch;
  const gmailMailer = createMailer(gmailConfig, { fetchImpl });
  await assert.rejects(
    gmailMailer.sendMail({ to: "a@example.com", subject: "s", html: "h", text: "t" }),
    (error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      assert.match(message, /Gmail API token refresh failed with HTTP 400/);
      assert.doesNotMatch(message, /refresh-token-value|client-secret-value/);
      assert.match(message, /\[redacted\]/);
      return true;
    },
  );
});

test("subscribe is double opt-in: pending, confirm, duplicate, unsubscribe, resubscribe", async () => {
  const noConsent = await post("/api/newsletter", { email: "ama@example.com" });
  assert.equal(noConsent.status, 400);

  const honeypot = await post("/api/newsletter", {
    email: "bot@example.com", consent: true, website: "https://spam.example",
  });
  assert.equal(honeypot.status, 201);
  assert.equal(subscribers.has("bot@example.com"), false);

  const first = await post("/api/newsletter", {
    email: "Ama@Example.com", name: "Ama Serwaa", source: "footer", consent: true, website: "",
  });
  assert.equal(first.status, 201);
  const firstBody = await first.json() as { data: { status: string; email: { sent: boolean } } };
  assert.equal(firstBody.data.status, "pending");
  assert.equal(firstBody.data.email.sent, true);
  assert.equal(sentMail.length, 1);
  assert.equal(sentMail[0].to, "ama@example.com");
  const staleToken = tokenFrom(sentMail[0], "confirm");

  // Duplicate while pending resends with a fresh token, still one row.
  const resent = await post("/api/newsletter", { email: "ama@example.com", consent: true });
  assert.equal(resent.status, 201);
  assert.equal(subscribers.size, 1);
  assert.equal(sentMail.length, 2);
  const confirmToken = tokenFrom(sentMail[1], "confirm");
  assert.notEqual(confirmToken, staleToken);

  const stale = await post("/api/newsletter/confirm", { token: staleToken });
  assert.equal(stale.status, 400);

  const confirmed = await post("/api/newsletter/confirm", { token: confirmToken });
  assert.equal(confirmed.status, 200);
  const confirmedBody = await confirmed.json() as { data: { status: string } };
  assert.equal(confirmedBody.data.status, "active");
  assert.equal(sentMail.length, 3); // welcome email
  assert.match(sentMail[2].subject, /Welcome/);

  // Duplicate while active is a no-op and sends nothing.
  const duplicate = await post("/api/newsletter", { email: "ama@example.com", consent: true });
  assert.equal(duplicate.status, 200);
  const duplicateBody = await duplicate.json() as { data: { alreadySubscribed: boolean } };
  assert.equal(duplicateBody.data.alreadySubscribed, true);
  assert.equal(sentMail.length, 3);

  const unsubscribeToken = tokenFrom(sentMail[2], "unsubscribe");
  const unsubscribed = await post("/api/newsletter/unsubscribe", { token: unsubscribeToken });
  assert.equal(unsubscribed.status, 200);
  assert.equal(subscribers.get("ama@example.com")?.status, "unsubscribed");
  const again = await post("/api/newsletter/unsubscribe", { token: unsubscribeToken });
  assert.equal(again.status, 200);
  const againBody = await again.json() as { data: { alreadyUnsubscribed: boolean } };
  assert.equal(againBody.data.alreadyUnsubscribed, true);

  // Resubscribe goes through double opt-in again.
  const resubscribe = await post("/api/newsletter", { email: "ama@example.com", consent: true });
  assert.equal(resubscribe.status, 201);
  assert.equal(subscribers.get("ama@example.com")?.status, "pending");
  const reconfirm = await post("/api/newsletter/confirm", {
    token: tokenFrom(sentMail.at(-1)!, "confirm"),
  });
  assert.equal(reconfirm.status, 200);
  assert.equal(subscribers.get("ama@example.com")?.status, "active");
});

test("admin newsletter routes require an admin; campaigns preview, test and send", async () => {
  const unauthenticated = await fetch(`${base}/api/admin/newsletter/status`);
  assert.equal(unauthenticated.status, 401);
  const nonAdmin = await fetch(`${base}/api/admin/newsletter/status`, {
    headers: { Cookie: cookieFor(BUILDER_ID) },
  });
  assert.equal(nonAdmin.status, 403);

  const status = await fetch(`${base}/api/admin/newsletter/status`, { headers: adminHeaders });
  assert.equal(status.status, 200);
  const statusBody = await status.json() as {
    data: { mailer: { configured: boolean; provider: string; fromEmail: string }; subscribers: { active: number } };
  };
  assert.equal(statusBody.data.mailer.configured, true);
  assert.equal(statusBody.data.mailer.provider, "gmail-api");
  assert.equal(statusBody.data.mailer.fromEmail, "thestartuplens1@gmail.com");
  assert.equal(statusBody.data.subscribers.active, 1);

  // A pending subscriber must not receive campaigns.
  await post("/api/newsletter", { email: "pending@example.com", consent: true });

  const created = await post("/api/admin/newsletter/campaigns", {
    subject: "Founder lessons", bodyText: "Hello builders.\n\nShip it.",
  }, adminHeaders);
  assert.equal(created.status, 201);
  const campaign = (await created.json() as { data: { campaign: { id: string } } }).data.campaign;

  const preview = await post(`/api/admin/newsletter/campaigns/${campaign.id}/preview`, {}, adminHeaders);
  const previewBody = await preview.json() as { data: { preview: { html: string; text: string } } };
  assert.match(previewBody.data.preview.html, /Unsubscribe/);
  assert.match(previewBody.data.preview.text, /thestartuplens1@gmail\.com/);

  const mailBefore = sentMail.length;
  const testSend = await post(`/api/admin/newsletter/campaigns/${campaign.id}/test`,
    { email: "admin@example.com" }, adminHeaders);
  const testBody = await testSend.json() as { data: { test: { sent: boolean } } };
  assert.equal(testBody.data.test.sent, true);
  assert.equal(sentMail.length, mailBefore + 1);

  const send = await post(`/api/admin/newsletter/campaigns/${campaign.id}/send`, {}, adminHeaders);
  const sendBody = await send.json() as {
    data: { configured: boolean; sent: number; campaign: { status: string } };
  };
  assert.equal(sendBody.data.configured, true);
  assert.equal(sendBody.data.sent, 1); // only the active subscriber
  assert.equal(sendBody.data.campaign.status, "sent");
  assert.equal(sentMail.at(-1)?.to, "ama@example.com");
  assert.match(sentMail.at(-1)?.text ?? "", /Unsubscribe: https:/);

  const deliveryList = await fetch(
    `${base}/api/admin/newsletter/campaigns/${campaign.id}/deliveries`,
    { headers: adminHeaders },
  );
  const deliveryBody = await deliveryList.json() as {
    data: { deliveries: Array<{ status: string; email: string }> };
  };
  assert.equal(deliveryBody.data.deliveries.length, 1);
  assert.equal(deliveryBody.data.deliveries[0].status, "sent");

  // CSV export carries no token hashes.
  const exported = await fetch(`${base}/api/admin/newsletter/subscribers/export`, {
    headers: adminHeaders,
  });
  assert.equal(exported.status, 200);
  const csv = await exported.text();
  assert.match(csv, /ama@example\.com/);
  assert.doesNotMatch(csv, /token_hash/);
  const hash = String(subscribers.get("ama@example.com")?.unsubscribe_token_hash);
  assert.equal(csv.includes(hash), false);
});

test("campaign queues without a provider and sends once configured", async () => {
  const created = await post("/api/admin/newsletter/campaigns", {
    subject: "Queued while email is down", bodyText: "Wait for it.",
  }, adminHeaders);
  const campaign = (await created.json() as { data: { campaign: { id: string } } }).data.campaign;

  mailer.configured = false;
  const mailBefore = sentMail.length;
  const queued = await post(`/api/admin/newsletter/campaigns/${campaign.id}/send`, {}, adminHeaders);
  const queuedBody = await queued.json() as {
    data: { configured: boolean; sent: number; campaign: { status: string } };
  };
  assert.equal(queuedBody.data.configured, false);
  assert.equal(queuedBody.data.sent, 0);
  assert.equal(queuedBody.data.campaign.status, "queued");
  assert.equal(sentMail.length, mailBefore);
  assert.equal(
    deliveries.filter((d) => d.campaign_id === campaign.id && d.status === "queued").length,
    1,
  );

  mailer.configured = true;
  const sent = await post(`/api/admin/newsletter/campaigns/${campaign.id}/send`, {}, adminHeaders);
  const sentBody = await sent.json() as { data: { sent: number; campaign: { status: string } } };
  assert.equal(sentBody.data.sent, 1);
  assert.equal(sentBody.data.campaign.status, "sent");
});

test("weekly digest automation is secret-guarded and idempotent per ISO week", async () => {
  const wrongSecret = await post("/api/newsletter/automation/weekly-digest", {},
    { "x-cron-secret": "wrong" });
  assert.equal(wrongSecret.status, 401);
  const wrongAliasSecret = await post("/api/newsletter/automation/weekly-digest", {},
    { "x-newsletter-cron-secret": "wrong" });
  assert.equal(wrongAliasSecret.status, 401);

  const mailBefore = sentMail.length;
  const first = await post("/api/newsletter/automation/weekly-digest", {},
    { "x-cron-secret": "test-cron-secret" });
  assert.equal(first.status, 200);
  const firstBody = await first.json() as {
    data: { created: boolean; duplicate: boolean; campaign: { id: string; kind: string } };
  };
  assert.equal(firstBody.data.created, true);
  assert.equal(firstBody.data.campaign.kind, "weekly_digest");
  assert.equal(sentMail.length, mailBefore + 1);
  assert.match(sentMail.at(-1)?.text ?? "", /Fresh story/);
  assert.match(sentMail.at(-1)?.text ?? "", /\/stories\/fresh-story/);
  const digestDeliveries = deliveries.filter(
    (d) => d.campaign_id === firstBody.data.campaign.id,
  ).length;

  // The Muse weekly schedule sends x-newsletter-cron-secret; it must
  // authenticate the same secret and hit the same duplicate protection.
  const second = await post("/api/newsletter/automation/weekly-digest", {},
    { "x-newsletter-cron-secret": "test-cron-secret" });
  const secondBody = await second.json() as {
    data: { created: boolean; duplicate: boolean; campaign: { id: string } };
  };
  assert.equal(secondBody.data.created, false);
  assert.equal(secondBody.data.duplicate, true);
  assert.equal(secondBody.data.campaign.id, firstBody.data.campaign.id);
  assert.equal(sentMail.length, mailBefore + 1); // nothing resent
  assert.equal(
    deliveries.filter((d) => d.campaign_id === firstBody.data.campaign.id).length,
    digestDeliveries,
  );

  // The admin UI calls /generate-digest; it must reach the same handler
  // (admin-guarded, duplicate for this week, and sends nothing new).
  const unauthenticatedDigest = await post("/api/admin/newsletter/generate-digest", {});
  assert.equal(unauthenticatedDigest.status, 401);
  const adminDigest = await post("/api/admin/newsletter/generate-digest", {}, adminHeaders);
  assert.equal(adminDigest.status, 200);
  const adminDigestBody = await adminDigest.json() as {
    data: { created: boolean; duplicate: boolean; campaign: { id: string } };
  };
  assert.equal(adminDigestBody.data.created, false);
  assert.equal(adminDigestBody.data.duplicate, true);
  assert.equal(adminDigestBody.data.campaign.id, firstBody.data.campaign.id);
  assert.equal(sentMail.length, mailBefore + 1);
});

test("founder drops expose story/startup links and admin accepts camelCase", async () => {
  const list = await fetch(`${base}/api/founder-drops`);
  const listBody = await list.json() as {
    data: { drops: Array<{ storySlug: string; startupSlug: string; sourceUrl?: string }> };
  };
  assert.equal(listBody.data.drops[0].storySlug, "built-a-bakery-in-college");
  assert.equal(listBody.data.drops[0].startupSlug, "");
  assert.match(listBody.data.drops[0].sourceUrl ?? "", /youtube\.com/);

  const patched = await fetch(`${base}/api/admin/founder-drops/${DROP_ID}`, {
    method: "PATCH",
    headers: adminHeaders,
    body: JSON.stringify({ storySlug: "built-a-bakery-in-college", startupSlug: "some-startup", sourceUrl: "https://example.com/source", sortOrder: 42 }),
  });
  assert.equal(patched.status, 200);
  assert.equal(drop.story_slug, "built-a-bakery-in-college");
  assert.equal(drop.startup_slug, "some-startup");
  assert.equal(drop.source_url, "https://example.com/source");
  assert.equal(drop.sort_order, 42);
});

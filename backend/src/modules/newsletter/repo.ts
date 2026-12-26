import type pg from "pg";
import {
  mapNewsletterSubscriberRow,
  type NewsletterSubscriberRow,
} from "../subscribers/mappers/mapNewsletterSubscriberRow.js";
import type {
  NewsletterSubscriber,
  NewsletterSubscriberStatus,
} from "../subscribers/model/NewsletterSubscriber.js";
import type {
  CampaignKind,
  CampaignStatus,
  DeliveryStatus,
  NewsletterCampaign,
  NewsletterDelivery,
} from "./model.js";

// Internal subscriber row including token hashes. Never returned by routes.
export type SubscriberRecord = NewsletterSubscriber & {
  confirmTokenHash: string | null;
  unsubscribeTokenHash: string | null;
};

type SubscriberDbRow = NewsletterSubscriberRow & {
  confirm_token_hash: string | null;
  unsubscribe_token_hash: string | null;
};

const SUBSCRIBER_COLUMNS =
  "id, email, name, source, status, confirm_token_hash, unsubscribe_token_hash, confirmed_at, unsubscribed_at, created_at, updated_at";

const mapSubscriberRecord = (row: SubscriberDbRow): SubscriberRecord => ({
  ...mapNewsletterSubscriberRow(row),
  confirmTokenHash: row.confirm_token_hash ?? null,
  unsubscribeTokenHash: row.unsubscribe_token_hash ?? null,
});

export const findSubscriberByEmail = async (
  pool: pg.Pool,
  email: string,
): Promise<SubscriberRecord | null> => {
  const result = await pool.query<SubscriberDbRow>(
    `SELECT ${SUBSCRIBER_COLUMNS} FROM newsletter_subscribers WHERE email = $1 LIMIT 1`,
    [email],
  );
  return result.rows[0] ? mapSubscriberRecord(result.rows[0]) : null;
};

export const findSubscriberById = async (
  pool: pg.Pool,
  id: string,
): Promise<SubscriberRecord | null> => {
  const result = await pool.query<SubscriberDbRow>(
    `SELECT ${SUBSCRIBER_COLUMNS} FROM newsletter_subscribers WHERE id = $1 LIMIT 1`,
    [id],
  );
  return result.rows[0] ? mapSubscriberRecord(result.rows[0]) : null;
};

// Insert a new pending subscriber, or move a pending/unsubscribed one back
// to pending with fresh tokens (resend confirmation / resubscribe). An
// already-active subscriber is left untouched and returns null.
export const upsertPendingSubscriber = async (
  pool: pg.Pool,
  input: {
    email: string;
    name: string;
    source: string;
    confirmTokenHash: string;
    unsubscribeTokenHash: string;
  },
): Promise<SubscriberRecord | null> => {
  const result = await pool.query<SubscriberDbRow>(
    `INSERT INTO newsletter_subscribers
       (email, name, source, status, confirm_token_hash, unsubscribe_token_hash)
     VALUES ($1, $2, $3, 'pending', $4, $5)
     ON CONFLICT (email) DO UPDATE SET
       name = CASE WHEN EXCLUDED.name <> '' THEN EXCLUDED.name ELSE newsletter_subscribers.name END,
       source = EXCLUDED.source,
       status = 'pending',
       confirm_token_hash = EXCLUDED.confirm_token_hash,
       unsubscribe_token_hash = EXCLUDED.unsubscribe_token_hash,
       unsubscribed_at = NULL,
       updated_at = now()
     WHERE newsletter_subscribers.status <> 'active'
     RETURNING ${SUBSCRIBER_COLUMNS}`,
    [input.email, input.name, input.source, input.confirmTokenHash, input.unsubscribeTokenHash],
  );
  return result.rows[0] ? mapSubscriberRecord(result.rows[0]) : null;
};

export const confirmSubscriber = async (
  pool: pg.Pool,
  confirmTokenHash: string,
  unsubscribeTokenHash: string,
): Promise<SubscriberRecord | null> => {
  const result = await pool.query<SubscriberDbRow>(
    `UPDATE newsletter_subscribers SET
       status = 'active',
       confirmed_at = COALESCE(confirmed_at, now()),
       confirm_token_hash = NULL,
       unsubscribe_token_hash = $2,
       unsubscribed_at = NULL,
       updated_at = now()
     WHERE confirm_token_hash = $1 AND status = 'pending'
     RETURNING ${SUBSCRIBER_COLUMNS}`,
    [confirmTokenHash, unsubscribeTokenHash],
  );
  return result.rows[0] ? mapSubscriberRecord(result.rows[0]) : null;
};

export const findSubscriberByUnsubscribeHash = async (
  pool: pg.Pool,
  hash: string,
): Promise<SubscriberRecord | null> => {
  const direct = await pool.query<SubscriberDbRow>(
    `SELECT ${SUBSCRIBER_COLUMNS} FROM newsletter_subscribers
     WHERE unsubscribe_token_hash = $1 LIMIT 1`,
    [hash],
  );
  if (direct.rows[0]) return mapSubscriberRecord(direct.rows[0]);
  // Per-delivery unsubscribe tokens from campaign emails.
  const viaDelivery = await pool.query<SubscriberDbRow>(
    `SELECT s.id, s.email, s.name, s.source, s.status, s.confirm_token_hash,
            s.unsubscribe_token_hash, s.confirmed_at, s.unsubscribed_at,
            s.created_at, s.updated_at
     FROM newsletter_subscribers s
     JOIN newsletter_deliveries d
       ON d.unsubscribe_token_hash = $1
      AND (d.subscriber_id = s.id
           OR (d.subscriber_id IS NULL AND lower(d.email) = lower(s.email)))
     LIMIT 1`,
    [hash],
  );
  return viaDelivery.rows[0] ? mapSubscriberRecord(viaDelivery.rows[0]) : null;
};

export const unsubscribeSubscriber = async (
  pool: pg.Pool,
  id: string,
): Promise<SubscriberRecord | null> => {
  const result = await pool.query<SubscriberDbRow>(
    `UPDATE newsletter_subscribers SET
       status = 'unsubscribed',
       unsubscribed_at = COALESCE(unsubscribed_at, now()),
       confirm_token_hash = NULL,
       updated_at = now()
     WHERE id = $1
     RETURNING ${SUBSCRIBER_COLUMNS}`,
    [id],
  );
  return result.rows[0] ? mapSubscriberRecord(result.rows[0]) : null;
};

export type SubscriberFilters = {
  q?: string;
  status?: NewsletterSubscriberStatus;
};

export const listSubscribers = async (
  pool: pg.Pool,
  filters: SubscriberFilters,
  limit: number,
  offset: number,
): Promise<{ subscribers: NewsletterSubscriber[]; total: number }> => {
  const result = await pool.query<SubscriberDbRow & { total_count: string }>(
    `SELECT ${SUBSCRIBER_COLUMNS}, COUNT(*) OVER() AS total_count
     FROM newsletter_subscribers
     WHERE ($1::text IS NULL OR email ILIKE '%' || $1 || '%'
         OR name ILIKE '%' || $1 || '%' OR source ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR status = $2)
     ORDER BY created_at DESC
     LIMIT $3 OFFSET $4`,
    [filters.q ?? null, filters.status ?? null, limit, offset],
  );
  return {
    subscribers: result.rows.map(mapNewsletterSubscriberRow),
    total: result.rows[0] ? Number(result.rows[0].total_count) : 0,
  };
};

export const exportSubscribers = async (
  pool: pg.Pool,
  filters: SubscriberFilters,
): Promise<NewsletterSubscriber[]> => {
  const result = await pool.query<SubscriberDbRow>(
    `SELECT ${SUBSCRIBER_COLUMNS} FROM newsletter_subscribers
     WHERE ($1::text IS NULL OR email ILIKE '%' || $1 || '%'
         OR name ILIKE '%' || $1 || '%' OR source ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR status = $2)
     ORDER BY created_at DESC
     LIMIT 10000`,
    [filters.q ?? null, filters.status ?? null],
  );
  return result.rows.map(mapNewsletterSubscriberRow);
};

export const deleteSubscriber = async (
  pool: pg.Pool,
  id: string,
): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM newsletter_subscribers WHERE id = $1`,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
};

const countBy = async (
  pool: pg.Pool,
  sql: string,
  params: unknown[] = [],
): Promise<Record<string, number>> => {
  const result = await pool.query<{ key: string; count: string }>(sql, params);
  return Object.fromEntries(result.rows.map((row) => [row.key, Number(row.count)]));
};

export const subscriberCounts = (pool: pg.Pool) =>
  countBy(
    pool,
    `SELECT status AS key, COUNT(*) AS count FROM newsletter_subscribers GROUP BY status`,
  );

export const campaignCounts = (pool: pg.Pool) =>
  countBy(
    pool,
    `SELECT status AS key, COUNT(*) AS count FROM newsletter_campaigns GROUP BY status`,
  );

export const deliveryCountsAll = (pool: pg.Pool) =>
  countBy(
    pool,
    `SELECT status AS key, COUNT(*) AS count FROM newsletter_deliveries GROUP BY status`,
  );

// ---------------------------------------------------------------------------
// Campaigns
// ---------------------------------------------------------------------------

type CampaignDbRow = {
  id: string;
  subject: string;
  preheader: string;
  body_html: string;
  body_text: string;
  kind: CampaignKind;
  status: CampaignStatus;
  digest_key: string | null;
  content_snapshot: Record<string, unknown> | string;
  created_by: string | null;
  queued_at: Date | string | null;
  sent_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
  delivery_total?: string;
  delivery_queued?: string;
  delivery_sending?: string;
  delivery_sent?: string;
  delivery_failed?: string;
  delivery_skipped?: string;
};

const CAMPAIGN_COLUMNS =
  "id, subject, preheader, body_html, body_text, kind, status, digest_key, content_snapshot, created_by, queued_at, sent_at, created_at, updated_at";

const toIso = (value: Date | string | null | undefined): string | undefined => {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
};

const mapCampaign = (row: CampaignDbRow): NewsletterCampaign => ({
  id: row.id,
  subject: row.subject,
  preheader: row.preheader ?? "",
  bodyHtml: row.body_html ?? "",
  bodyText: row.body_text ?? "",
  kind: row.kind,
  status: row.status,
  ...(row.digest_key ? { digestKey: row.digest_key } : {}),
  contentSnapshot:
    typeof row.content_snapshot === "string"
      ? (JSON.parse(row.content_snapshot) as Record<string, unknown>)
      : (row.content_snapshot ?? {}),
  ...(row.created_by ? { createdBy: row.created_by } : {}),
  ...(toIso(row.queued_at) ? { queuedAt: toIso(row.queued_at) } : {}),
  ...(toIso(row.sent_at) ? { sentAt: toIso(row.sent_at) } : {}),
  createdAt: toIso(row.created_at) ?? new Date(0).toISOString(),
  updatedAt: toIso(row.updated_at) ?? new Date(0).toISOString(),
  ...(row.delivery_total !== undefined
    ? {
        deliveryCounts: {
          total: Number(row.delivery_total),
          queued: Number(row.delivery_queued ?? 0),
          sending: Number(row.delivery_sending ?? 0),
          sent: Number(row.delivery_sent ?? 0),
          failed: Number(row.delivery_failed ?? 0),
          skipped: Number(row.delivery_skipped ?? 0),
        },
      }
    : {}),
});

export type CreateCampaignInput = {
  subject: string;
  preheader: string;
  bodyHtml: string;
  bodyText: string;
  kind: CampaignKind;
  status: CampaignStatus;
  digestKey?: string;
  contentSnapshot?: Record<string, unknown>;
  createdBy?: string;
};

// Returns null when the digest_key already exists (idempotent digest).
export const createCampaign = async (
  pool: pg.Pool,
  input: CreateCampaignInput,
): Promise<NewsletterCampaign | null> => {
  const result = await pool.query<CampaignDbRow>(
    `INSERT INTO newsletter_campaigns
       (subject, preheader, body_html, body_text, kind, status, digest_key,
        content_snapshot, created_by, queued_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9,
             CASE WHEN $6 = 'queued' THEN now() ELSE NULL END)
     ON CONFLICT DO NOTHING
     RETURNING ${CAMPAIGN_COLUMNS}`,
    [
      input.subject,
      input.preheader,
      input.bodyHtml,
      input.bodyText,
      input.kind,
      input.status,
      input.digestKey ?? null,
      JSON.stringify(input.contentSnapshot ?? {}),
      input.createdBy ?? null,
    ],
  );
  return result.rows[0] ? mapCampaign(result.rows[0]) : null;
};

export const findCampaignById = async (
  pool: pg.Pool,
  id: string,
): Promise<NewsletterCampaign | null> => {
  const result = await pool.query<CampaignDbRow>(
    `SELECT ${CAMPAIGN_COLUMNS} FROM newsletter_campaigns WHERE id = $1 LIMIT 1`,
    [id],
  );
  return result.rows[0] ? mapCampaign(result.rows[0]) : null;
};

export const findCampaignByDigestKey = async (
  pool: pg.Pool,
  digestKey: string,
): Promise<NewsletterCampaign | null> => {
  const result = await pool.query<CampaignDbRow>(
    `SELECT ${CAMPAIGN_COLUMNS} FROM newsletter_campaigns WHERE digest_key = $1 LIMIT 1`,
    [digestKey],
  );
  return result.rows[0] ? mapCampaign(result.rows[0]) : null;
};

export const lastDigestCampaign = async (
  pool: pg.Pool,
): Promise<NewsletterCampaign | null> => {
  const result = await pool.query<CampaignDbRow>(
    `SELECT ${CAMPAIGN_COLUMNS} FROM newsletter_campaigns
     WHERE kind = 'weekly_digest'
     ORDER BY created_at DESC LIMIT 1`,
  );
  return result.rows[0] ? mapCampaign(result.rows[0]) : null;
};

export const listCampaigns = async (
  pool: pg.Pool,
  filters: { status?: CampaignStatus; kind?: CampaignKind },
  limit: number,
  offset: number,
): Promise<{ campaigns: NewsletterCampaign[]; total: number }> => {
  const result = await pool.query<CampaignDbRow & { total_count: string }>(
    `SELECT c.id, c.subject, c.preheader, c.body_html, c.body_text, c.kind,
            c.status, c.digest_key, c.content_snapshot, c.created_by,
            c.queued_at, c.sent_at, c.created_at, c.updated_at,
            COUNT(d.id) AS delivery_total,
            COUNT(d.id) FILTER (WHERE d.status = 'queued') AS delivery_queued,
            COUNT(d.id) FILTER (WHERE d.status = 'sending') AS delivery_sending,
            COUNT(d.id) FILTER (WHERE d.status = 'sent') AS delivery_sent,
            COUNT(d.id) FILTER (WHERE d.status = 'failed') AS delivery_failed,
            COUNT(d.id) FILTER (WHERE d.status = 'skipped') AS delivery_skipped,
            COUNT(*) OVER() AS total_count
     FROM newsletter_campaigns c
     LEFT JOIN newsletter_deliveries d ON d.campaign_id = c.id
     WHERE ($1::text IS NULL OR c.status = $1)
       AND ($2::text IS NULL OR c.kind = $2)
     GROUP BY c.id
     ORDER BY c.created_at DESC
     LIMIT $3 OFFSET $4`,
    [filters.status ?? null, filters.kind ?? null, limit, offset],
  );
  return {
    campaigns: result.rows.map(mapCampaign),
    total: result.rows[0] ? Number(result.rows[0].total_count) : 0,
  };
};

const CAMPAIGN_EDITABLE: Record<string, string> = {
  subject: "subject",
  preheader: "preheader",
  bodyHtml: "body_html",
  bodyText: "body_text",
};

export const updateCampaign = async (
  pool: pg.Pool,
  id: string,
  fields: Partial<Record<"subject" | "preheader" | "bodyHtml" | "bodyText", string>>,
): Promise<NewsletterCampaign | null> => {
  const columns: string[] = [];
  const values: unknown[] = [id];
  for (const [field, column] of Object.entries(CAMPAIGN_EDITABLE)) {
    const value = fields[field as keyof typeof fields];
    if (value !== undefined) {
      values.push(value);
      columns.push(`${column} = $${values.length}`);
    }
  }
  if (columns.length === 0) return findCampaignById(pool, id);
  const result = await pool.query<CampaignDbRow>(
    `UPDATE newsletter_campaigns SET ${columns.join(", ")}, updated_at = now()
     WHERE id = $1 RETURNING ${CAMPAIGN_COLUMNS}`,
    values,
  );
  return result.rows[0] ? mapCampaign(result.rows[0]) : null;
};

export const setCampaignStatus = async (
  pool: pg.Pool,
  id: string,
  status: CampaignStatus,
): Promise<NewsletterCampaign | null> => {
  const result = await pool.query<CampaignDbRow>(
    `UPDATE newsletter_campaigns SET
       status = $2,
       queued_at = CASE WHEN $2 = 'queued' THEN COALESCE(queued_at, now()) ELSE queued_at END,
       sent_at = CASE WHEN $2 IN ('sent', 'partially_sent') THEN COALESCE(sent_at, now()) ELSE sent_at END,
       updated_at = now()
     WHERE id = $1 RETURNING ${CAMPAIGN_COLUMNS}`,
    [id, status],
  );
  return result.rows[0] ? mapCampaign(result.rows[0]) : null;
};

export const deleteCampaign = async (
  pool: pg.Pool,
  id: string,
): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM newsletter_campaigns WHERE id = $1`,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
};

// ---------------------------------------------------------------------------
// Deliveries
// ---------------------------------------------------------------------------

type DeliveryDbRow = {
  id: string;
  campaign_id: string;
  subscriber_id: string | null;
  email: string;
  subscriber_name?: string | null;
  subscriber_status?: NewsletterSubscriberStatus | null;
  status: DeliveryStatus;
  attempts: number;
  last_error: string | null;
  provider_message_id: string | null;
  queued_at: Date | string;
  sent_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

export type QueuedDelivery = NewsletterDelivery & {
  subscriberStatus?: NewsletterSubscriberStatus;
};

const mapDelivery = (row: DeliveryDbRow): QueuedDelivery => ({
  id: row.id,
  campaignId: row.campaign_id,
  ...(row.subscriber_id ? { subscriberId: row.subscriber_id } : {}),
  email: row.email,
  ...(row.subscriber_name ? { subscriberName: row.subscriber_name } : {}),
  ...(row.subscriber_status ? { subscriberStatus: row.subscriber_status } : {}),
  status: row.status,
  attempts: Number(row.attempts ?? 0),
  ...(row.last_error ? { lastError: row.last_error } : {}),
  ...(row.provider_message_id
    ? { providerMessageId: row.provider_message_id }
    : {}),
  queuedAt: toIso(row.queued_at) ?? new Date(0).toISOString(),
  ...(toIso(row.sent_at) ? { sentAt: toIso(row.sent_at) } : {}),
  createdAt: toIso(row.created_at) ?? new Date(0).toISOString(),
  updatedAt: toIso(row.updated_at) ?? new Date(0).toISOString(),
});

const DELIVERY_COLUMNS =
  "d.id, d.campaign_id, d.subscriber_id, d.email, d.status, d.attempts, d.last_error, d.provider_message_id, d.queued_at, d.sent_at, d.created_at, d.updated_at";

// Queue one delivery per active subscriber. Re-queueing is a no-op for
// recipients already queued/sent thanks to the (campaign, email) unique key.
export const queueDeliveries = async (
  pool: pg.Pool,
  campaignId: string,
): Promise<number> => {
  const result = await pool.query(
    `INSERT INTO newsletter_deliveries (campaign_id, subscriber_id, email)
     SELECT $1, id, email FROM newsletter_subscribers WHERE status = 'active'
     ON CONFLICT (campaign_id, email) DO NOTHING
     RETURNING id`,
    [campaignId],
  );
  return result.rowCount ?? result.rows.length;
};

export const listQueuedDeliveries = async (
  pool: pg.Pool,
  campaignId: string,
  limit: number,
): Promise<QueuedDelivery[]> => {
  const result = await pool.query<DeliveryDbRow>(
    `SELECT ${DELIVERY_COLUMNS}, s.name AS subscriber_name, s.status AS subscriber_status
     FROM newsletter_deliveries d
     LEFT JOIN newsletter_subscribers s ON s.id = d.subscriber_id
     WHERE d.campaign_id = $1 AND d.status = 'queued'
     ORDER BY d.created_at ASC
     LIMIT $2`,
    [campaignId, limit],
  );
  return result.rows.map(mapDelivery);
};

export const markDeliverySending = async (
  pool: pg.Pool,
  id: string,
  unsubscribeTokenHash: string,
): Promise<void> => {
  await pool.query(
    `UPDATE newsletter_deliveries SET
       status = 'sending', attempts = attempts + 1,
       unsubscribe_token_hash = $2, updated_at = now()
     WHERE id = $1`,
    [id, unsubscribeTokenHash],
  );
};

export const markDeliverySent = async (
  pool: pg.Pool,
  id: string,
  providerMessageId: string | undefined,
): Promise<void> => {
  await pool.query(
    `UPDATE newsletter_deliveries SET
       status = 'sent', sent_at = now(), last_error = NULL,
       provider_message_id = $2, updated_at = now()
     WHERE id = $1`,
    [id, providerMessageId ?? null],
  );
};

export const markDeliveryFailed = async (
  pool: pg.Pool,
  id: string,
  error: string,
): Promise<void> => {
  await pool.query(
    `UPDATE newsletter_deliveries SET
       status = 'failed', last_error = $2, updated_at = now()
     WHERE id = $1`,
    [id, error.slice(0, 1000)],
  );
};

export const markDeliverySkipped = async (
  pool: pg.Pool,
  id: string,
  reason: string,
): Promise<void> => {
  await pool.query(
    `UPDATE newsletter_deliveries SET
       status = 'skipped', last_error = $2, updated_at = now()
     WHERE id = $1`,
    [id, reason.slice(0, 1000)],
  );
};

export const campaignDeliveryCounts = async (
  pool: pg.Pool,
  campaignId: string,
): Promise<Record<DeliveryStatus, number> & { total: number }> => {
  const counts = await countBy(
    pool,
    `SELECT status AS key, COUNT(*) AS count FROM newsletter_deliveries
     WHERE campaign_id = $1 GROUP BY status`,
    [campaignId],
  );
  const result = {
    queued: counts.queued ?? 0,
    sending: counts.sending ?? 0,
    sent: counts.sent ?? 0,
    failed: counts.failed ?? 0,
    skipped: counts.skipped ?? 0,
    total: 0,
  };
  result.total =
    result.queued + result.sending + result.sent + result.failed + result.skipped;
  return result;
};

export const listDeliveries = async (
  pool: pg.Pool,
  filters: { campaignId?: string; status?: DeliveryStatus },
  limit: number,
  offset: number,
): Promise<{ deliveries: NewsletterDelivery[]; total: number }> => {
  const result = await pool.query<DeliveryDbRow & { total_count: string }>(
    `SELECT ${DELIVERY_COLUMNS}, s.name AS subscriber_name,
            COUNT(*) OVER() AS total_count
     FROM newsletter_deliveries d
     LEFT JOIN newsletter_subscribers s ON s.id = d.subscriber_id
     WHERE ($1::uuid IS NULL OR d.campaign_id = $1)
       AND ($2::text IS NULL OR d.status = $2)
     ORDER BY d.created_at DESC
     LIMIT $3 OFFSET $4`,
    [filters.campaignId ?? null, filters.status ?? null, limit, offset],
  );
  return {
    deliveries: result.rows.map(mapDelivery),
    total: result.rows[0] ? Number(result.rows[0].total_count) : 0,
  };
};

// ---------------------------------------------------------------------------
// Weekly-digest content: only items created since the last digest.
// ---------------------------------------------------------------------------

export type DigestStory = { title: string; slug: string; excerpt: string; createdAt: string };
export type DigestDrop = {
  title: string; slug: string; quote: string; founderName: string;
  startupName: string; storySlug: string; startupSlug: string;
  videoUrl?: string; createdAt: string;
};
export type DigestStartup = { name: string; slug: string; tagline: string; createdAt: string };
export type DigestEvent = {
  title: string; date: string; time: string; location: string;
  description: string; registrationUrl: string; createdAt: string;
};

export const listDigestStories = async (
  pool: pg.Pool, since: Date, limit: number,
): Promise<DigestStory[]> => {
  const result = await pool.query<{
    title: string; slug: string; excerpt: string; created_at: Date | string;
  }>(
    `SELECT title, slug, excerpt, created_at FROM stories
     WHERE published = true AND created_at > $1
     ORDER BY created_at DESC LIMIT $2`,
    [since, limit],
  );
  return result.rows.map((row) => ({
    title: row.title, slug: row.slug, excerpt: row.excerpt,
    createdAt: toIso(row.created_at) ?? "",
  }));
};

export const listDigestDrops = async (
  pool: pg.Pool, since: Date, limit: number,
): Promise<DigestDrop[]> => {
  const result = await pool.query<{
    title: string; slug: string; quote: string; founder_name: string;
    startup_name: string; story_slug: string; startup_slug: string;
    video_url: string | null; created_at: Date | string;
  }>(
    `SELECT title, slug, quote, founder_name, startup_name, story_slug,
            startup_slug, video_url, created_at
     FROM founder_drops
     WHERE published = true AND created_at > $1
     ORDER BY featured DESC, created_at DESC LIMIT $2`,
    [since, limit],
  );
  return result.rows.map((row) => ({
    title: row.title, slug: row.slug, quote: row.quote,
    founderName: row.founder_name, startupName: row.startup_name,
    storySlug: row.story_slug ?? "", startupSlug: row.startup_slug ?? "",
    ...(row.video_url ? { videoUrl: row.video_url } : {}),
    createdAt: toIso(row.created_at) ?? "",
  }));
};

export const listDigestStartups = async (
  pool: pg.Pool, since: Date, limit: number,
): Promise<DigestStartup[]> => {
  const result = await pool.query<{
    name: string; slug: string; tagline: string; created_at: Date | string;
  }>(
    `SELECT name, slug, tagline, created_at FROM startups
     WHERE status = 'published' AND created_at > $1
     ORDER BY created_at DESC LIMIT $2`,
    [since, limit],
  );
  return result.rows.map((row) => ({
    name: row.name, slug: row.slug, tagline: row.tagline,
    createdAt: toIso(row.created_at) ?? "",
  }));
};

export const listDigestEvents = async (
  pool: pg.Pool, since: Date, limit: number,
): Promise<DigestEvent[]> => {
  const result = await pool.query<{
    title: string; date: string; time: string; location: string;
    description: string; registration_url: string; created_at: Date | string;
  }>(
    `SELECT title, date, time, location, description, registration_url, created_at
     FROM events
     WHERE published = true AND created_at > $1
     ORDER BY created_at DESC LIMIT $2`,
    [since, limit],
  );
  return result.rows.map((row) => ({
    title: row.title, date: row.date, time: row.time, location: row.location,
    description: row.description, registrationUrl: row.registration_url,
    createdAt: toIso(row.created_at) ?? "",
  }));
};

// Retry support: failed deliveries go back to queued on the next send.
export const requeueFailedDeliveries = async (
  pool: pg.Pool,
  campaignId: string,
): Promise<number> => {
  const result = await pool.query(
    `UPDATE newsletter_deliveries SET status = 'queued', updated_at = now()
     WHERE campaign_id = $1 AND status = 'failed' RETURNING id`,
    [campaignId],
  );
  return result.rowCount ?? result.rows.length;
};

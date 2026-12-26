import { apiFetch, ApiError, getApiBaseUrl } from "./client";

export type NewsletterSource = "footer" | "home" | "community" | "contact" | (string & {});

export interface NewsletterSubscribeInput {
  email: string;
  name?: string;
  source: NewsletterSource;
  consent: true;
  /** Honeypot — always sent empty by real visitors. */
  website: string;
}

export interface NewsletterSubscribeResult {
  status: string;
  message?: string;
}

export type NewsletterSubscriberStatus = "pending" | "confirmed" | "unsubscribed" | (string & {});

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  status: NewsletterSubscriberStatus;
  source?: string;
  createdAt?: string;
  confirmedAt?: string;
  unsubscribedAt?: string;
}

export interface NewsletterSetupStatus {
  configured: boolean;
  provider?: string;
  fromEmail?: string;
  replyToEmail?: string;
  totalSubscribers?: number;
  confirmedSubscribers?: number;
  pendingSubscribers?: number;
  unsubscribedSubscribers?: number;
  /** Any extra setup fields the API returns, shown read-only in admin. */
  details: Record<string, unknown>;
}

export type NewsletterCampaignStatus = "draft" | "sending" | "sent" | "failed" | (string & {});

export interface NewsletterCampaign {
  id: string;
  subject: string;
  preheader?: string;
  bodyText?: string;
  bodyHtml?: string;
  status: NewsletterCampaignStatus;
  recipientCount?: number;
  sentCount?: number;
  createdAt?: string;
  updatedAt?: string;
  sentAt?: string;
}

export interface NewsletterCampaignInput {
  subject: string;
  preheader?: string;
  bodyText: string;
  bodyHtml?: string;
}

export interface NewsletterCampaignPreview {
  subject?: string;
  preheader?: string;
  html?: string;
  text?: string;
}

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function pick(raw: Raw, ...keys: string[]): unknown {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null && raw[key] !== "") return raw[key];
  }
  return undefined;
}
const asString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
const asNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return undefined;
};
const asBool = (value: unknown): boolean | undefined =>
  typeof value === "boolean" ? value : undefined;

/** Unwrap `{ subscriber }`, `{ campaign }`, `{ items }`, `{ data }`-style envelopes. */
function unwrap(value: unknown, ...keys: string[]): unknown {
  if (!isRecord(value)) return value;
  for (const key of keys) {
    if (value[key] !== undefined) return value[key];
  }
  return value;
}
function unwrapList(value: unknown, ...keys: string[]): Raw[] {
  const list = unwrap(value, ...keys, "items", "results", "data");
  return Array.isArray(list) ? list.filter(isRecord) : [];
}

function normalizeSubscriber(raw: Raw): NewsletterSubscriber {
  return {
    id: String(pick(raw, "id", "_id") ?? ""),
    email: asString(pick(raw, "email")) ?? "",
    name: asString(pick(raw, "name", "displayName", "display_name")),
    status: asString(pick(raw, "status", "state")) ?? "pending",
    source: asString(pick(raw, "source")),
    createdAt: asString(pick(raw, "createdAt", "created_at", "subscribedAt", "subscribed_at")),
    confirmedAt: asString(pick(raw, "confirmedAt", "confirmed_at")),
    unsubscribedAt: asString(pick(raw, "unsubscribedAt", "unsubscribed_at")),
  };
}

function normalizeCampaign(raw: Raw): NewsletterCampaign {
  return {
    id: String(pick(raw, "id", "_id") ?? ""),
    subject: asString(pick(raw, "subject", "title")) ?? "(No subject)",
    preheader: asString(pick(raw, "preheader", "previewText", "preview_text")),
    bodyText: asString(pick(raw, "bodyText", "body_text", "text", "body", "content")),
    bodyHtml: asString(pick(raw, "bodyHtml", "body_html", "html")),
    status: asString(pick(raw, "status", "state")) ?? "draft",
    recipientCount: asNumber(pick(raw, "recipientCount", "recipient_count", "recipients")),
    sentCount: asNumber(pick(raw, "sentCount", "sent_count", "deliveredCount", "delivered_count")),
    createdAt: asString(pick(raw, "createdAt", "created_at")),
    updatedAt: asString(pick(raw, "updatedAt", "updated_at")),
    sentAt: asString(pick(raw, "sentAt", "sent_at")),
  };
}

/* ---------------- Public (double opt-in) ---------------- */

export async function subscribeNewsletterApi(
  input: NewsletterSubscribeInput
): Promise<NewsletterSubscribeResult> {
  const data = await apiFetch<unknown>("/newsletter", {
    method: "POST",
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      ...(input.name?.trim() ? { name: input.name.trim() } : {}),
      source: input.source,
      consent: true,
      website: input.website ?? "",
    }),
  });
  const raw = isRecord(unwrap(data, "subscriber", "subscription")) ? (unwrap(data, "subscriber", "subscription") as Raw) : {};
  return {
    status: asString(pick(raw, "status", "state")) ?? "pending",
    message: asString(pick(raw, "message")),
  };
}

export async function confirmNewsletterApi(token: string): Promise<{ status: string; message?: string }> {
  const data = await apiFetch<unknown>("/newsletter/confirm", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  const raw = isRecord(data) ? data : {};
  return { status: asString(pick(raw, "status", "state")) ?? "confirmed", message: asString(pick(raw, "message")) };
}

export async function unsubscribeNewsletterApi(token: string): Promise<{ status: string; message?: string }> {
  const data = await apiFetch<unknown>("/newsletter/unsubscribe", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  const raw = isRecord(data) ? data : {};
  return { status: asString(pick(raw, "status", "state")) ?? "unsubscribed", message: asString(pick(raw, "message")) };
}

/* ---------------- Admin ---------------- */

export async function fetchNewsletterStatusApi(): Promise<NewsletterSetupStatus> {
  const data = await apiFetch<unknown>("/admin/newsletter/status");
  const raw = isRecord(unwrap(data, "status", "setup", "newsletter")) ? (unwrap(data, "status", "setup", "newsletter") as Raw) : {};
  const counts = isRecord(pick(raw, "counts", "subscribers", "subscriberCounts")) ? (pick(raw, "counts", "subscribers", "subscriberCounts") as Raw) : raw;
  const mailer = isRecord(pick(raw, "mailer", "email", "smtp")) ? (pick(raw, "mailer", "email", "smtp") as Raw) : {};
  const automation = isRecord(pick(raw, "automation")) ? (pick(raw, "automation") as Raw) : {};
  const configured =
    asBool(pick(mailer, "configured", "ready")) ??
    asBool(pick(raw, "configured", "ready", "emailConfigured", "email_configured", "providerConfigured")) ??
    Boolean(asString(pick(raw, "provider", "fromEmail", "from_email", "senderEmail", "sender_email")));
  const details: Raw = { ...raw };
  for (const [prefix, nested] of [["mailer", mailer], ["automation", automation], ["counts", counts]] as const) {
    for (const [key, value] of Object.entries(nested)) details[`${prefix}.${key}`] = value;
  }
  return {
    configured,
    provider: asString(pick(mailer, "provider", "host")) ?? asString(pick(raw, "provider", "emailProvider", "email_provider")),
    fromEmail: asString(pick(mailer, "fromEmail", "from_email", "from", "senderEmail", "user")) ?? asString(pick(raw, "fromEmail", "from_email", "senderEmail", "sender_email", "from")),
    replyToEmail: asString(pick(mailer, "replyToEmail", "reply_to_email", "replyTo", "reply_to")) ?? asString(pick(raw, "replyToEmail", "reply_to_email", "replyTo", "reply_to")),
    totalSubscribers: asNumber(pick(counts, "totalSubscribers", "total_subscribers", "total")),
    confirmedSubscribers: asNumber(pick(counts, "confirmedSubscribers", "confirmed_subscribers", "confirmed", "active")),
    pendingSubscribers: asNumber(pick(counts, "pendingSubscribers", "pending_subscribers", "pending")),
    unsubscribedSubscribers: asNumber(pick(counts, "unsubscribedSubscribers", "unsubscribed_subscribers", "unsubscribed")),
    details,
  };
}

export async function fetchNewsletterSubscribersApi(
  query = "",
  status = ""
): Promise<NewsletterSubscriber[]> {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (status) params.set("status", status);
  params.set("limit", "200");
  const data = await apiFetch<unknown>(`/admin/newsletter/subscribers?${params.toString()}`);
  return unwrapList(data, "subscribers").map(normalizeSubscriber).filter((s) => s.id || s.email);
}

export async function deleteNewsletterSubscriberApi(id: string): Promise<void> {
  await apiFetch(`/admin/newsletter/subscribers/${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** Export may be a CSV file download or a JSON envelope containing CSV text. */
export async function exportNewsletterSubscribersApi(): Promise<Blob> {
  const response = await fetch(`${getApiBaseUrl()}/admin/newsletter/subscribers/export`, {
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "text/csv, application/json" },
  });
  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok) {
    const payload = (await response.clone().json().catch(() => null)) as
      | { status?: string; http_status?: number; message?: string; code?: string }
      | null;
    throw new ApiError({
      status: "error",
      http_status: payload?.http_status ?? response.status,
      message: payload?.message ?? "Export failed. Please try again.",
      code: payload?.code ?? "EXPORT_FAILED",
    });
  }
  if (contentType.includes("application/json")) {
    const payload = (await response.json().catch(() => null)) as Raw | null;
    const data = payload && isRecord(payload.data) ? payload.data : payload;
    const csv = data && isRecord(data) ? asString(pick(data, "csv", "content", "text")) : undefined;
    if (csv) return new Blob([csv], { type: "text/csv;charset=utf-8" });
    const rows = data ? unwrapList(data, "subscribers") : [];
    if (rows.length) {
      const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const lines = [
        "email,name,status,source,created_at,confirmed_at",
        ...rows.map((r) => {
          const s = normalizeSubscriber(r);
          return [s.email, s.name ?? "", s.status, s.source ?? "", s.createdAt ?? "", s.confirmedAt ?? ""].map(escape).join(",");
        }),
      ];
      return new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    }
    throw new ApiError({ status: "error", http_status: 200, message: "Export returned no subscriber data.", code: "EXPORT_EMPTY" });
  }
  return response.blob();
}

export async function fetchNewsletterCampaignsApi(): Promise<NewsletterCampaign[]> {
  const data = await apiFetch<unknown>("/admin/newsletter/campaigns?limit=100");
  return unwrapList(data, "campaigns").map(normalizeCampaign).filter((c) => c.id);
}

const campaignPayload = (input: NewsletterCampaignInput) => ({
  subject: input.subject.trim(),
  ...(input.preheader?.trim() ? { preheader: input.preheader.trim() } : {}),
  bodyText: input.bodyText,
  body: input.bodyText,
  ...(input.bodyHtml?.trim() ? { bodyHtml: input.bodyHtml, html: input.bodyHtml } : {}),
});

export async function createNewsletterCampaignApi(
  input: NewsletterCampaignInput
): Promise<NewsletterCampaign> {
  const data = await apiFetch<unknown>("/admin/newsletter/campaigns", {
    method: "POST",
    body: JSON.stringify(campaignPayload(input)),
  });
  const raw = unwrap(data, "campaign");
  return normalizeCampaign(isRecord(raw) ? raw : {});
}

export async function updateNewsletterCampaignApi(
  id: string,
  input: NewsletterCampaignInput
): Promise<NewsletterCampaign> {
  let data: unknown;
  try {
    data = await apiFetch<unknown>(`/admin/newsletter/campaigns/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(campaignPayload(input)),
    });
  } catch (err) {
    if (!(err instanceof ApiError) || ![404, 405].includes(err.status)) throw err;
    data = await apiFetch<unknown>(`/admin/newsletter/campaigns/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(campaignPayload(input)),
    });
  }
  const raw = unwrap(data, "campaign");
  return normalizeCampaign(isRecord(raw) ? raw : { id, ...campaignPayload(input) });
}

export async function previewNewsletterCampaignApi(
  id: string
): Promise<NewsletterCampaignPreview> {
  let data: unknown;
  try {
    data = await apiFetch<unknown>(
      `/admin/newsletter/campaigns/${encodeURIComponent(id)}/preview`,
      { method: "POST", body: JSON.stringify({}) }
    );
  } catch (err) {
    if (!(err instanceof ApiError) || ![404, 405].includes(err.status)) throw err;
    data = await apiFetch<unknown>(
      `/admin/newsletter/campaigns/${encodeURIComponent(id)}/preview`
    );
  }
  const raw = isRecord(unwrap(data, "preview", "campaign")) ? (unwrap(data, "preview", "campaign") as Raw) : {};
  return {
    subject: asString(pick(raw, "subject")),
    preheader: asString(pick(raw, "preheader", "previewText", "preview_text")),
    html: asString(pick(raw, "html", "bodyHtml", "body_html", "renderedHtml", "rendered_html")),
    text: asString(pick(raw, "text", "bodyText", "body_text", "body", "content")),
  };
}

export async function testNewsletterCampaignApi(id: string, email?: string): Promise<void> {
  await apiFetch(`/admin/newsletter/campaigns/${encodeURIComponent(id)}/test`, {
    method: "POST",
    body: JSON.stringify(email?.trim() ? { email: email.trim(), testEmail: email.trim() } : {}),
  });
}

export async function sendNewsletterCampaignApi(id: string): Promise<NewsletterCampaign | null> {
  const data = await apiFetch<unknown>(
    `/admin/newsletter/campaigns/${encodeURIComponent(id)}/send`,
    { method: "POST", body: JSON.stringify({}) }
  );
  const raw = unwrap(data, "campaign");
  return isRecord(raw) && (raw.id || raw.subject) ? normalizeCampaign(raw) : null;
}

export interface NewsletterDigestResult {
  campaign: NewsletterCampaign | null;
  created?: boolean;
  duplicate?: boolean;
  skipped?: boolean;
  reason?: string;
}

export async function generateNewsletterDigestApi(
  send = false
): Promise<NewsletterDigestResult> {
  const data = await apiFetch<unknown>("/admin/newsletter/generate-digest", {
    method: "POST",
    body: JSON.stringify(send ? { send: true } : {}),
  });
  const envelope = isRecord(data) ? data : {};
  const raw = unwrap(data, "campaign", "digest", "draft");
  return {
    campaign: isRecord(raw) && (raw.id || raw.subject) ? normalizeCampaign(raw) : null,
    created: asBool(pick(envelope, "created")),
    duplicate: asBool(pick(envelope, "duplicate")),
    skipped: asBool(pick(envelope, "skipped")),
    reason: asString(pick(envelope, "reason", "message")),
  };
}

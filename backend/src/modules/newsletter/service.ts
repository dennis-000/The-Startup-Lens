import type pg from "pg";
import { AppError } from "../../http/errors/AppError.js";
import type { NewsletterSubscriber } from "../subscribers/model/NewsletterSubscriber.js";
import {
  loadNewsletterConfig,
  type NewsletterConfig,
} from "./config.js";
import { collectDigestContent, isoWeekKey, renderDigest, type DigestContent } from "./digest.js";
import { createMailer, type Mailer } from "./mailer.js";
import type { NewsletterCampaign } from "./model.js";
import * as repo from "./repo.js";
import {
  campaignEmail,
  confirmationEmail,
  welcomeEmail,
  type RenderedEmail,
} from "./templates.js";
import { createToken, hashToken } from "./tokens.js";

export type NewsletterDeps = {
  pool: pg.Pool;
  config: NewsletterConfig;
  mailer: Mailer;
};

export const createNewsletterDeps = (
  pool: pg.Pool,
  overrides: { config?: NewsletterConfig; mailer?: Mailer } = {},
): NewsletterDeps => {
  const config = overrides.config ?? loadNewsletterConfig();
  return { pool, config, mailer: overrides.mailer ?? createMailer(config) };
};

export type EmailOutcome = {
  configured: boolean;
  sent: boolean;
  messageId?: string;
  error?: string;
};

const publicSubscriber = (record: repo.SubscriberRecord): NewsletterSubscriber => {
  const { confirmTokenHash: _c, unsubscribeTokenHash: _u, ...rest } = record;
  return rest;
};

const confirmUrl = (deps: NewsletterDeps, rawToken: string): string =>
  `${deps.config.appUrl}/newsletter/confirm?token=${encodeURIComponent(rawToken)}`;

const unsubscribeUrl = (deps: NewsletterDeps, rawToken: string): string =>
  `${deps.config.appUrl}/newsletter/unsubscribe?token=${encodeURIComponent(rawToken)}`;

const listUnsubscribeUrl = (
  deps: NewsletterDeps,
  rawToken: string,
): string | undefined =>
  deps.config.apiUrl
    ? `${deps.config.apiUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(rawToken)}`
    : undefined;

// Sends without ever faking success: unconfigured email and transport errors
// come back as { sent: false } so callers can report them honestly.
const trySend = async (
  deps: NewsletterDeps,
  to: string,
  email: RenderedEmail,
  unsubscribeRawToken?: string,
): Promise<EmailOutcome> => {
  if (!deps.mailer.configured) return { configured: false, sent: false };
  try {
    const result = await deps.mailer.sendMail({
      to,
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(unsubscribeRawToken
        ? {
            unsubscribeUrl: unsubscribeUrl(deps, unsubscribeRawToken),
            listUnsubscribeUrl: listUnsubscribeUrl(deps, unsubscribeRawToken),
          }
        : {}),
    });
    return { configured: true, sent: true, messageId: result.messageId };
  } catch (error) {
    return {
      configured: true,
      sent: false,
      error: error instanceof Error ? error.message : "Email send failed",
    };
  }
};

export type SubscribeResult = {
  subscriber: NewsletterSubscriber;
  status: NewsletterSubscriber["status"];
  alreadySubscribed: boolean;
  confirmationRequired: boolean;
  email: EmailOutcome;
};

// Double opt-in subscribe. New, pending (resend) and unsubscribed
// (resubscribe) addresses go to 'pending' and get a confirmation email;
// an already-active address is a no-op duplicate.
export const subscribe = async (
  deps: NewsletterDeps,
  input: { email: string; name: string; source: string },
): Promise<SubscribeResult> => {
  const confirm = createToken();
  const unsubscribe = createToken();
  const pending = await repo.upsertPendingSubscriber(deps.pool, {
    email: input.email,
    name: input.name,
    source: input.source,
    confirmTokenHash: confirm.hash,
    unsubscribeTokenHash: unsubscribe.hash,
  });

  if (!pending) {
    const existing = await repo.findSubscriberByEmail(deps.pool, input.email);
    if (!existing) {
      throw new AppError({
        statusCode: 500,
        code: "NEWSLETTER_SUBSCRIBE_FAILED",
        message: "Could not complete newsletter subscription",
      });
    }
    return {
      subscriber: publicSubscriber(existing),
      status: existing.status,
      alreadySubscribed: existing.status === "active",
      confirmationRequired: existing.status === "pending",
      email: { configured: deps.mailer.configured, sent: false },
    };
  }

  const email = await trySend(
    deps,
    pending.email,
    confirmationEmail({
      appUrl: deps.config.appUrl,
      name: pending.name,
      confirmUrl: confirmUrl(deps, confirm.raw),
      unsubscribeUrl: unsubscribeUrl(deps, unsubscribe.raw),
    }),
    unsubscribe.raw,
  );
  return {
    subscriber: publicSubscriber(pending),
    status: pending.status,
    alreadySubscribed: false,
    confirmationRequired: true,
    email,
  };
};

export type ConfirmResult = {
  subscriber: NewsletterSubscriber;
  status: "active";
  email: EmailOutcome;
};

export const confirmSubscription = async (
  deps: NewsletterDeps,
  rawToken: string,
): Promise<ConfirmResult> => {
  const unsubscribe = createToken();
  const confirmed = await repo.confirmSubscriber(
    deps.pool,
    hashToken(rawToken),
    unsubscribe.hash,
  );
  if (!confirmed) {
    throw new AppError({
      statusCode: 400,
      code: "INVALID_TOKEN",
      message: "This confirmation link is invalid or has already been used",
    });
  }
  const email = await trySend(
    deps,
    confirmed.email,
    welcomeEmail({
      appUrl: deps.config.appUrl,
      name: confirmed.name,
      unsubscribeUrl: unsubscribeUrl(deps, unsubscribe.raw),
    }),
    unsubscribe.raw,
  );
  return { subscriber: publicSubscriber(confirmed), status: "active", email };
};

export type UnsubscribeResult = {
  subscriber: NewsletterSubscriber;
  status: "unsubscribed";
  alreadyUnsubscribed: boolean;
};

export const unsubscribe = async (
  deps: NewsletterDeps,
  rawToken: string,
): Promise<UnsubscribeResult> => {
  const found = await repo.findSubscriberByUnsubscribeHash(
    deps.pool,
    hashToken(rawToken),
  );
  if (!found) {
    throw new AppError({
      statusCode: 400,
      code: "INVALID_TOKEN",
      message: "This unsubscribe link is invalid",
    });
  }
  if (found.status === "unsubscribed") {
    return {
      subscriber: publicSubscriber(found),
      status: "unsubscribed",
      alreadyUnsubscribed: true,
    };
  }
  const updated = await repo.unsubscribeSubscriber(deps.pool, found.id);
  const record = updated ?? found;
  return {
    subscriber: publicSubscriber(record),
    status: "unsubscribed",
    alreadyUnsubscribed: false,
  };
};

// ---------------------------------------------------------------------------
// Campaigns
// ---------------------------------------------------------------------------

export const getCampaignOrThrow = async (
  deps: NewsletterDeps,
  id: string,
): Promise<NewsletterCampaign> => {
  const campaign = await repo.findCampaignById(deps.pool, id);
  if (!campaign) {
    throw new AppError({
      statusCode: 404,
      code: "CAMPAIGN_NOT_FOUND",
      message: "Newsletter campaign not found",
    });
  }
  return campaign;
};

export const previewCampaign = (
  deps: NewsletterDeps,
  campaign: NewsletterCampaign,
  name = "",
): RenderedEmail =>
  campaignEmail({
    appUrl: deps.config.appUrl,
    name,
    subject: campaign.subject,
    preheader: campaign.preheader,
    bodyHtml: campaign.bodyHtml,
    bodyText: campaign.bodyText,
    unsubscribeUrl: `${deps.config.appUrl}/newsletter/unsubscribe?token=preview`,
  });

export const sendTestCampaign = async (
  deps: NewsletterDeps,
  campaign: NewsletterCampaign,
  to: string,
  name = "",
): Promise<EmailOutcome & { to: string }> => {
  const rendered = campaignEmail({
    appUrl: deps.config.appUrl,
    name,
    subject: `[Test] ${campaign.subject}`,
    preheader: campaign.preheader,
    bodyHtml: campaign.bodyHtml,
    bodyText: campaign.bodyText,
    unsubscribeUrl: `${deps.config.appUrl}/newsletter/unsubscribe`,
  });
  const outcome = await trySend(deps, to, rendered);
  return { ...outcome, to };
};

export type SendCampaignResult = {
  campaign: NewsletterCampaign;
  configured: boolean;
  queued: number;
  attempted: number;
  sent: number;
  failed: number;
  skipped: number;
  remaining: number;
  deliveryCounts: Awaited<ReturnType<typeof repo.campaignDeliveryCounts>>;
};

const clampBatchSize = (value: number | undefined): number =>
  Math.min(Math.max(Math.floor(value ?? 50) || 50, 1), 100);

// Queues deliveries for every active subscriber, then sends one batch.
// Without a configured provider deliveries stay queued and configured:false is reported;
// nothing is ever marked sent that was not handed to the transport.
export const sendCampaign = async (
  deps: NewsletterDeps,
  campaignId: string,
  batchSize?: number,
): Promise<SendCampaignResult> => {
  const campaign = await getCampaignOrThrow(deps, campaignId);
  if (campaign.status === "sending") {
    throw new AppError({
      statusCode: 409,
      code: "CAMPAIGN_SENDING",
      message: "This campaign is already sending",
    });
  }
  if (campaign.status === "sent" || campaign.status === "cancelled") {
    throw new AppError({
      statusCode: 409,
      code: "CAMPAIGN_NOT_SENDABLE",
      message: `A ${campaign.status} campaign cannot be sent again; duplicate it instead`,
    });
  }

  await repo.requeueFailedDeliveries(deps.pool, campaign.id);
  const queued = await repo.queueDeliveries(deps.pool, campaign.id);
  let current =
    (await repo.setCampaignStatus(deps.pool, campaign.id, "queued")) ?? campaign;

  if (!deps.mailer.configured) {
    const deliveryCounts = await repo.campaignDeliveryCounts(deps.pool, campaign.id);
    return {
      campaign: current,
      configured: false,
      queued,
      attempted: 0,
      sent: 0,
      failed: 0,
      skipped: 0,
      remaining: deliveryCounts.queued,
      deliveryCounts,
    };
  }

  const batch = await repo.listQueuedDeliveries(
    deps.pool,
    campaign.id,
    clampBatchSize(batchSize),
  );
  let sent = 0;
  let failed = 0;
  let skipped = 0;

  if (batch.length > 0) {
    current =
      (await repo.setCampaignStatus(deps.pool, campaign.id, "sending")) ?? current;
    for (const delivery of batch) {
      if (delivery.subscriberStatus && delivery.subscriberStatus !== "active") {
        await repo.markDeliverySkipped(
          deps.pool,
          delivery.id,
          `Subscriber is ${delivery.subscriberStatus}`,
        );
        skipped += 1;
        continue;
      }
      const unsubscribeToken = createToken();
      await repo.markDeliverySending(deps.pool, delivery.id, unsubscribeToken.hash);
      const rendered = campaignEmail({
        appUrl: deps.config.appUrl,
        name: delivery.subscriberName ?? "",
        subject: campaign.subject,
        preheader: campaign.preheader,
        bodyHtml: campaign.bodyHtml,
        bodyText: campaign.bodyText,
        unsubscribeUrl: unsubscribeUrl(deps, unsubscribeToken.raw),
      });
      const outcome = await trySend(deps, delivery.email, rendered, unsubscribeToken.raw);
      if (outcome.sent) {
        await repo.markDeliverySent(deps.pool, delivery.id, outcome.messageId);
        sent += 1;
      } else {
        await repo.markDeliveryFailed(
          deps.pool,
          delivery.id,
          outcome.error ?? "Email send failed",
        );
        failed += 1;
      }
    }
  }

  const deliveryCounts = await repo.campaignDeliveryCounts(deps.pool, campaign.id);
  const remaining = deliveryCounts.queued + deliveryCounts.sending;
  const finalStatus =
    deliveryCounts.total === 0 || remaining > 0
      ? "queued"
      : deliveryCounts.failed > 0 && deliveryCounts.sent === 0
        ? "failed"
        : deliveryCounts.failed > 0
          ? "partially_sent"
          : "sent";
  current =
    (await repo.setCampaignStatus(deps.pool, campaign.id, finalStatus)) ?? current;

  return {
    campaign: current,
    configured: true,
    queued,
    attempted: batch.length,
    sent,
    failed,
    skipped,
    remaining,
    deliveryCounts,
  };
};

// Queue deliveries without sending (admin "queue" action). Sending happens
// through sendCampaign, which is also what the automation calls.
export const queueCampaign = async (
  deps: NewsletterDeps,
  campaignId: string,
): Promise<{ campaign: NewsletterCampaign; queued: number; configured: boolean }> => {
  const campaign = await getCampaignOrThrow(deps, campaignId);
  if (["sent", "cancelled", "sending"].includes(campaign.status)) {
    throw new AppError({
      statusCode: 409,
      code: "CAMPAIGN_NOT_SENDABLE",
      message: `A ${campaign.status} campaign cannot be queued`,
    });
  }
  await repo.requeueFailedDeliveries(deps.pool, campaign.id);
  const queued = await repo.queueDeliveries(deps.pool, campaign.id);
  const updated =
    (await repo.setCampaignStatus(deps.pool, campaign.id, "queued")) ?? campaign;
  return { campaign: updated, queued, configured: deps.mailer.configured };
};

// ---------------------------------------------------------------------------
// Weekly digest
// ---------------------------------------------------------------------------

export type GenerateDigestResult = {
  campaign: NewsletterCampaign | null;
  created: boolean;
  duplicate: boolean;
  skipped: boolean;
  reason?: string;
  digestKey: string;
  content: DigestContent | Record<string, unknown>;
  sendResult?: SendCampaignResult;
};

// Idempotent per ISO week via the unique digest_key. With no new content
// since the last digest nothing is created, so a later run in the same
// week can still pick up content published after this attempt.
export const generateWeeklyDigest = async (
  deps: NewsletterDeps,
  input: {
    now?: Date;
    send?: boolean;
    batchSize?: number;
    createdBy?: string;
  } = {},
): Promise<GenerateDigestResult> => {
  const now = input.now ?? new Date();
  const digestKey = isoWeekKey(now);

  const existing = await repo.findCampaignByDigestKey(deps.pool, digestKey);
  if (existing) {
    const sendResult =
      input.send && ["draft", "queued", "failed", "partially_sent"].includes(existing.status)
        ? await sendCampaign(deps, existing.id, input.batchSize)
        : undefined;
    return {
      campaign: sendResult?.campaign ?? existing,
      created: false,
      duplicate: true,
      skipped: false,
      digestKey,
      content: existing.contentSnapshot,
      ...(sendResult ? { sendResult } : {}),
    };
  }

  const content = await collectDigestContent(deps.pool, now);
  if (content.totalItems === 0) {
    return {
      campaign: null,
      created: false,
      duplicate: false,
      skipped: true,
      reason: "no_new_content",
      digestKey,
      content,
    };
  }

  const rendered = renderDigest(deps.config.appUrl, content, now);
  const created = await repo.createCampaign(deps.pool, {
    subject: rendered.subject,
    preheader: rendered.preheader,
    bodyHtml: rendered.bodyHtml,
    bodyText: rendered.bodyText,
    kind: "weekly_digest",
    status: "draft",
    digestKey,
    contentSnapshot: { ...content },
    createdBy: input.createdBy,
  });
  if (!created) {
    // Lost a race with a concurrent run for the same week.
    const winner = await repo.findCampaignByDigestKey(deps.pool, digestKey);
    return {
      campaign: winner,
      created: false,
      duplicate: true,
      skipped: false,
      digestKey,
      content: winner?.contentSnapshot ?? content,
    };
  }

  const sendResult = input.send
    ? await sendCampaign(deps, created.id, input.batchSize)
    : undefined;
  return {
    campaign: sendResult?.campaign ?? created,
    created: true,
    duplicate: false,
    skipped: false,
    digestKey,
    content,
    ...(sendResult ? { sendResult } : {}),
  };
};

export const newsletterStatus = async (deps: NewsletterDeps) => {
  const [subscribers, campaigns, deliveries, lastDigest] = await Promise.all([
    repo.subscriberCounts(deps.pool),
    repo.campaignCounts(deps.pool),
    repo.deliveryCountsAll(deps.pool),
    repo.lastDigestCampaign(deps.pool),
  ]);
  const withDefaults = (
    counts: Record<string, number>,
    keys: string[],
  ): Record<string, number> & { total: number } => {
    const result: Record<string, number> & { total: number } = { total: 0 };
    for (const key of keys) {
      result[key] = counts[key] ?? 0;
      result.total += result[key];
    }
    return result;
  };
  return {
    mailer: {
      configured: deps.mailer.configured,
      provider: deps.mailer.provider,
      from: deps.mailer.from,
      fromEmail: deps.mailer.fromEmail,
      replyTo: deps.mailer.replyTo,
      appUrl: deps.config.appUrl,
    },
    automation: {
      cronConfigured: Boolean(deps.config.cronSecret),
      currentDigestKey: isoWeekKey(new Date()),
      lastDigest: lastDigest
        ? {
            id: lastDigest.id,
            digestKey: lastDigest.digestKey,
            status: lastDigest.status,
            createdAt: lastDigest.createdAt,
            sentAt: lastDigest.sentAt,
          }
        : null,
    },
    subscribers: withDefaults(subscribers, ["pending", "active", "unsubscribed"]),
    campaigns: withDefaults(campaigns, [
      "draft", "queued", "sending", "sent", "partially_sent", "failed", "cancelled",
    ]),
    deliveries: withDefaults(deliveries, [
      "queued", "sending", "sent", "failed", "skipped",
    ]),
  };
};

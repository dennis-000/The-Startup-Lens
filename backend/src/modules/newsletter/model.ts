import type { IsoDateTimeString, Uuid } from "../shared/model/Identity.js";

export const CAMPAIGN_KINDS = ["manual", "weekly_digest"] as const;
export type CampaignKind = (typeof CAMPAIGN_KINDS)[number];

export const CAMPAIGN_STATUSES = [
  "draft",
  "queued",
  "sending",
  "sent",
  "partially_sent",
  "failed",
  "cancelled",
] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export const DELIVERY_STATUSES = [
  "queued",
  "sending",
  "sent",
  "failed",
  "skipped",
] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export type NewsletterCampaign = {
  id: Uuid;
  subject: string;
  preheader: string;
  bodyHtml: string;
  bodyText: string;
  kind: CampaignKind;
  status: CampaignStatus;
  digestKey?: string;
  contentSnapshot: Record<string, unknown>;
  createdBy?: Uuid;
  queuedAt?: IsoDateTimeString;
  sentAt?: IsoDateTimeString;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
  deliveryCounts?: Record<DeliveryStatus, number> & { total: number };
};

export type NewsletterDelivery = {
  id: Uuid;
  campaignId: Uuid;
  subscriberId?: Uuid;
  email: string;
  subscriberName?: string;
  status: DeliveryStatus;
  attempts: number;
  lastError?: string;
  providerMessageId?: string;
  queuedAt: IsoDateTimeString;
  sentAt?: IsoDateTimeString;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
};

import type { IsoDateTimeString, Uuid } from "../../shared/model/Identity.js";

export const NEWSLETTER_SUBSCRIBER_STATUSES = [
  "pending",
  "active",
  "unsubscribed",
] as const;
export type NewsletterSubscriberStatus =
  (typeof NEWSLETTER_SUBSCRIBER_STATUSES)[number];

export type NewsletterSubscriber = {
  id: Uuid;
  // Unique + lowercase at the API/DB layer so the same inbox can't subscribe twice.
  email: string;
  name: string;
  // Source tells us where the signup came from (footer, landing, etc.).
  source: string;
  // Double opt-in lifecycle: pending -> active (confirmed) -> unsubscribed.
  status: NewsletterSubscriberStatus;
  confirmedAt?: IsoDateTimeString;
  unsubscribedAt?: IsoDateTimeString;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
};

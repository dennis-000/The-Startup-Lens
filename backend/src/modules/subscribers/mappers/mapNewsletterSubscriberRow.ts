import type {
  NewsletterSubscriber,
  NewsletterSubscriberStatus,
} from "../model/NewsletterSubscriber.js";

// Token hashes are deliberately not part of this row shape: they must never
// leave the database layer in an API response.
export type NewsletterSubscriberRow = {
  id: string;
  email: string;
  name?: string | null;
  source: string;
  status?: NewsletterSubscriberStatus | null;
  confirmed_at?: Date | string | null;
  unsubscribed_at?: Date | string | null;
  created_at: Date | string;
  updated_at?: Date | string | null;
};

const toIso = (value: Date | string | null | undefined): string | undefined => {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
};

export const mapNewsletterSubscriberRow = (
  row: NewsletterSubscriberRow,
): NewsletterSubscriber => {
  const confirmedAt = toIso(row.confirmed_at);
  const unsubscribedAt = toIso(row.unsubscribed_at);
  const createdAt = toIso(row.created_at) ?? new Date(0).toISOString();
  return {
    id: row.id,
    email: row.email,
    name: row.name ?? "",
    source: row.source,
    status: row.status ?? "active",
    ...(confirmedAt ? { confirmedAt } : {}),
    ...(unsubscribedAt ? { unsubscribedAt } : {}),
    createdAt,
    updatedAt: toIso(row.updated_at) ?? createdAt,
  };
};

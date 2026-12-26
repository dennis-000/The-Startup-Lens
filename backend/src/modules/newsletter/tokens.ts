import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

// Confirm/unsubscribe tokens: the raw token only ever exists in the email
// link; the database stores its SHA-256 hash, so a DB leak cannot be used
// to confirm or unsubscribe anyone.
export const createToken = (): { raw: string; hash: string } => {
  const raw = randomBytes(32).toString("base64url");
  return { raw, hash: hashToken(raw) };
};

export const hashToken = (raw: string): string =>
  createHash("sha256").update(raw.trim()).digest("hex");

export const isPlausibleToken = (value: unknown): value is string =>
  typeof value === "string" && /^[A-Za-z0-9_-]{20,128}$/.test(value.trim());

// Constant-time comparison for the cron shared secret.
export const secretsMatch = (
  provided: string | undefined,
  expected: string | undefined,
): boolean => {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
};

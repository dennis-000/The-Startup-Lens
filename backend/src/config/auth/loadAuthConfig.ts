import type { AppEnv } from "../env/loadEnv.js";

const DEFAULT_JWT_SECRET = "replace-with-a-long-random-secret";
const DEFAULT_JWT_COOKIE_NAME = "tsl_access";
const DEFAULT_JWT_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7;
const DEFAULT_COOKIE_SAMESITE = "lax";

export type CookieSameSite = "lax" | "strict" | "none";

export type AuthConfig = {
  jwtSecret: string;
  jwtCookieName: string;
  jwtExpiresInSeconds: number;
  cookieSecure: boolean;
  cookieSameSite: CookieSameSite;
  // Cookie domain is optional so local dev works on localhost without extra config.
  cookieDomain?: string;
  // Google OAuth credentials are required only when Google auth is used.
  googleClientId?: string;
  googleClientSecret?: string;
  // The backend callback URL Google redirects to after account selection.
  googleRedirectUri?: string;
  // Public frontend origin used to send users back after the callback.
  appUrl?: string;
  adminEmails: string[];
};

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

const parseSameSite = (value: string | undefined): CookieSameSite => {
  if (value === "strict" || value === "none" || value === "lax") {
    return value;
  }

  return DEFAULT_COOKIE_SAMESITE;
};

export const loadAuthConfig = (env: AppEnv): AuthConfig => {
  const expiresValue = Number(process.env.JWT_EXPIRES_IN_SECONDS ?? DEFAULT_JWT_EXPIRES_IN_SECONDS);

  // Bad expiry values would silently create broken tokens or confusing auth failures.
  // Falling back to a known duration keeps local/dev boot safe.
  const jwtExpiresInSeconds =
    Number.isFinite(expiresValue) && expiresValue > 0
      ? expiresValue
      : DEFAULT_JWT_EXPIRES_IN_SECONDS;

  if (env.nodeEnv === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
    throw new Error("JWT_SECRET (at least 32 characters) is required in production");
  }

  const isProduction = env.nodeEnv === "production";
  const rawAppUrl = process.env.APP_URL?.trim();

  return {
    jwtSecret: process.env.JWT_SECRET ?? DEFAULT_JWT_SECRET,
    jwtCookieName: process.env.JWT_COOKIE_NAME ?? DEFAULT_JWT_COOKIE_NAME,
    jwtExpiresInSeconds,
    cookieSecure: process.env.COOKIE_SECURE === "true" || isProduction,
    cookieSameSite: parseSameSite(process.env.COOKIE_SAMESITE),
    cookieDomain: process.env.COOKIE_DOMAIN,
    // Env dashboards often keep a trailing newline or space from copy-paste.
    // Trim here because an untrimmed server copy would reject every valid Google token.
    googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || undefined,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() || undefined,
    // The full callback URL is configured in Google Cloud and supplied per
    // environment. Keeping it out of source prevents local and prod drift.
    googleRedirectUri: process.env.GOOGLE_REDIRECT_URI?.trim() || undefined,
    appUrl: rawAppUrl ? stripTrailingSlash(rawAppUrl) : undefined,
    adminEmails: (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  };
};

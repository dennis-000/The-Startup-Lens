export const OFFICIAL_EMAIL = "thestartuplens1@gmail.com";

export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://the-startup-lens.vercel.app"
).replace(/\/+$/, "");

export const appUrl = (path = "/") => `${APP_URL}${path.startsWith("/") ? path : `/${path}`}`;

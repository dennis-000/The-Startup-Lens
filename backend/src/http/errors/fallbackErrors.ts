import type { ErrorMap } from "../response/envelope.js";

const STATUS_DETAILS: Record<number, string> = {
  400: "Check the request and try again.",
  401: "Sign in again to continue.",
  403: "You do not have permission to do that.",
  404: "We could not find what you were looking for.",
  409: "Refresh the page and try again.",
  413: "Choose a smaller request and try again.",
  429: "Wait a moment and try again.",
  500: "Please try again in a moment.",
  502: "Please try again in a moment.",
  503: "Please try again in a moment.",
};

const UNIT_PREFIXES = [
  "CONNECTION",
  "BUILDER",
  "STARTUP",
  "STORY",
  "EVENT",
  "JOURNEY",
  "USER",
  "CONTACT",
  "PORTFOLIO",
  "NEWSLETTER",
  "MEDIA",
  "ANALYTICS",
  "SITE_CONTENT",
] as const;

const fieldForCode = (code: string): string => {
  const normalized = code.toUpperCase();

  // Auth and Google failures have no user-editable field, so they share the
  // auth key instead of inventing one key per error code.
  if (
    normalized === "FORBIDDEN" ||
    normalized === "ORIGIN_FORBIDDEN" ||
    normalized === "ADMIN_REQUIRED" ||
    normalized === "INVALID_TOKEN" ||
    normalized === "INVALID_CREDENTIALS" ||
    normalized.startsWith("AUTH_") ||
    normalized.startsWith("GOOGLE_")
  ) {
    return "auth";
  }

  if (normalized === "NOT_FOUND") return "resource";

  for (const prefix of UNIT_PREFIXES) {
    if (normalized.startsWith(prefix)) return prefix.toLowerCase();
  }

  const firstSegment = normalized.split("_")[0];
  return firstSegment ? firstSegment.toLowerCase() : "request";
};

// AppError sites that do not have a field-specific message still need a
// non-empty errors map so clients never receive an optional errors field.
export const fallbackErrors = (code: string, statusCode: number): ErrorMap => {
  const detail = STATUS_DETAILS[statusCode] ?? "Please try again.";
  return { [fieldForCode(code)]: [detail] };
};

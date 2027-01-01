import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

type Bucket = { count: number; resetAt: number };

type RateLimitOptions = {
  windowMs: number;
  max: number;
  field?: string;
  message?: string;
  detail?: string;
};

const DEFAULT_RATE_LIMIT_MESSAGE = "Too many attempts.";
const DEFAULT_RATE_LIMIT_DETAIL = "Please wait a few minutes and try again.";

// Single-instance launch guard. Move to Redis/shared storage before scaling
// the API horizontally; the limit is intentionally generous for real users.
export const rateLimit = (options: RateLimitOptions) => {
  const buckets = new Map<string, Bucket>();
  return (req: Request, _res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > options.max) {
      const message = options.message ?? DEFAULT_RATE_LIMIT_MESSAGE;
      const detail = options.detail ?? DEFAULT_RATE_LIMIT_DETAIL;
      const field = options.field ?? "request";
      next(new AppError({
        statusCode: 429,
        code: "RATE_LIMITED",
        message,
        errors: { [field]: [detail] },
      }));
      return;
    }
    next();
  };
};

import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import type pg from "pg";
import type { AuthConfig } from "../config/auth/loadAuthConfig.js";
import type { AppEnv } from "../config/env/loadEnv.js";
import { errorHandler } from "../http/middleware/errorHandler.js";
import { notFoundHandler } from "../http/middleware/notFoundHandler.js";
import { requestId } from "../http/middleware/requestId.js";
import { rateLimit } from "../http/middleware/rateLimit.js";
import { healthRoute } from "./health/healthRoute.js";
import { AppError } from "../http/errors/AppError.js";

const res403 = (next: (error: unknown) => void) =>
  next(new AppError({ statusCode: 403, code: "ORIGIN_FORBIDDEN", message: "Origin not allowed" }));
import { registerRoutes } from "./routes/registerRoutes.js";
import {
  createNewsletterDeps,
  type NewsletterDeps,
} from "../modules/newsletter/service.js";
import type { NewsletterConfig } from "../modules/newsletter/config.js";
import type { Mailer } from "../modules/newsletter/mailer.js";

type AppDeps = {
  env: AppEnv;
  auth: AuthConfig;
  pool: pg.Pool;
  // Optional overrides (tests inject a fake mailer); production loads
  // Email/APP_URL/cron settings from the environment.
  newsletter?: { config?: NewsletterConfig; mailer?: Mailer };
};

export const createApp = (deps: AppDeps): Express => {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  if (deps.env.nodeEnv === "production") app.set("trust proxy", 1);
  app.use(requestId);
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self' data:; media-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  });
  // CSRF defence for cookie-authenticated mutations: a browser Origin that
  // is not allowlisted may not mutate, even though CORS would hide the reply.
  app.use((req, _res, next) => {
    const origin = req.headers.origin;
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) &&
      origin &&
      !deps.env.corsOrigins.includes("*") &&
      !deps.env.corsOrigins.includes(origin)
    ) {
      res403(next);
      return;
    }
    next();
  });
  app.use(
    cors({
      origin: (origin, callback) => {
        // Non-browser clients do not send Origin. Browser requests are
        // credentialed, so only reflect exact origins from the allowlist.
        if (!origin || deps.env.corsOrigins.includes("*") || deps.env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    }),
  );
  // Cookie parser before routes so auth middleware can read the JWT cookie.
  app.use(cookieParser());
  // JSON body limit is explicit so large accidental payloads fail fast.
  app.use(express.json({ limit: "1mb" }));
  // Form posts carry the RFC 8058 one-click unsubscribe callback.
  app.use(express.urlencoded({ extended: false, limit: "16kb" }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    field: "auth",
    message: "Too many sign-in attempts.",
    detail: "Wait a few minutes before trying Google sign-in again.",
  });
  const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });
  app.use(["/api/auth/login", "/api/auth/signup", "/api/auth/google/start"], authLimiter);
  app.use(["/api/contact", "/api/submissions", "/api/story-submissions", "/api/newsletter"], formLimiter);

  app.get("/api/health", healthRoute(deps.pool));
  const newsletter: NewsletterDeps = createNewsletterDeps(deps.pool, deps.newsletter);
  registerRoutes(app, { pool: deps.pool, auth: deps.auth, newsletter });

  // Not-found and error handlers must stay last so they catch every route above.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

import { Router, type NextFunction, type Request, type Response } from "express";
import { AppError } from "../../http/errors/AppError.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { readEmail } from "../../http/validation/email/readEmail.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";
import { readOptionalString } from "../../http/validation/readFields.js";
import {
  confirmSubscription,
  generateWeeklyDigest,
  subscribe,
  unsubscribe,
  type NewsletterDeps,
} from "./service.js";
import { isPlausibleToken, secretsMatch } from "./tokens.js";

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

const wrap =
  (handler: Handler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    void handler(req, res, next).catch(next);
  };

const readToken = (req: Request): string => {
  const fromBody =
    req.body && typeof req.body === "object"
      ? (req.body as Record<string, unknown>).token
      : undefined;
  const candidate = fromBody ?? req.query.token ?? req.params.token;
  if (!isPlausibleToken(candidate)) {
    throw new AppError({
      statusCode: 400,
      code: "INVALID_TOKEN",
      message: "A valid token is required",
      errors: { token: ["A valid token is required"] },
    });
  }
  return candidate.trim();
};

const readBatchSize = (body: Record<string, unknown>): number | undefined => {
  const value = body.batchSize ?? body.limit;
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
};

export const createNewsletterRoutes = (deps: NewsletterDeps): Router => {
  const router = Router();

  const subscribeHandler = wrap(async (req, res) => {
    const body = parseJsonObject(req.body);

    // Honeypot: real visitors never fill the hidden "website" field.
    // Answer like a normal pending signup and store/send nothing.
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      res.status(201).json(
        successEnvelope({
          httpStatus: 201,
          message: "Please check your inbox to confirm your subscription",
          data: { status: "pending", confirmationRequired: true },
          code: "NEWSLETTER_PENDING_CONFIRMATION",
          requestId: req.requestId,
        }),
      );
      return;
    }

    if (body.consent !== true) {
      throw new AppError({
        statusCode: 400,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        errors: { consent: ["Please confirm you want to receive the newsletter"] },
      });
    }

    const name = (readOptionalString(body, "name") ?? "").slice(0, 120);
    const source = (readOptionalString(body, "source") ?? "website").slice(0, 80);
    const result = await subscribe(deps, { email: readEmail(body), name, source });

    const httpStatus = result.alreadySubscribed ? 200 : 201;
    const message = result.alreadySubscribed
      ? "You are already subscribed"
      : result.email.sent
        ? "Please check your inbox to confirm your subscription"
        : "Subscription recorded; the confirmation email could not be sent yet";
    res.status(httpStatus).json(
      successEnvelope({
        httpStatus,
        message,
        data: result,
        code: result.alreadySubscribed
          ? "NEWSLETTER_ALREADY_SUBSCRIBED"
          : "NEWSLETTER_PENDING_CONFIRMATION",
        requestId: req.requestId,
      }),
    );
  });

  router.post("/", subscribeHandler);
  router.post("/subscribe", subscribeHandler);

  const confirmHandler = wrap(async (req, res) => {
    const result = await confirmSubscription(deps, readToken(req));
    res.status(200).json(
      successEnvelope({
        httpStatus: 200,
        message: "Subscription confirmed. Welcome to The Startup Lens!",
        data: result,
        code: "NEWSLETTER_CONFIRMED",
        requestId: req.requestId,
      }),
    );
  });
  router.get("/confirm", confirmHandler);
  router.post("/confirm", confirmHandler);
  router.get("/confirm/:token", confirmHandler);
  router.post("/confirm/:token", confirmHandler);

  const unsubscribeHandler = wrap(async (req, res) => {
    const result = await unsubscribe(deps, readToken(req));
    res.status(200).json(
      successEnvelope({
        httpStatus: 200,
        message: result.alreadyUnsubscribed
          ? "You are already unsubscribed"
          : "You have been unsubscribed",
        data: result,
        code: "NEWSLETTER_UNSUBSCRIBED",
        requestId: req.requestId,
      }),
    );
  });
  router.get("/unsubscribe", unsubscribeHandler);
  router.post("/unsubscribe", unsubscribeHandler);
  router.get("/unsubscribe/:token", unsubscribeHandler);
  router.post("/unsubscribe/:token", unsubscribeHandler);

  // Weekly digest automation, called by the Muse weekly schedule
  // (x-newsletter-cron-secret) or Render Cron (x-cron-secret); see
  // docs/newsletter-automation.md. Idempotent per ISO week.
  router.post(
    "/automation/weekly-digest",
    wrap(async (req, res) => {
      if (!deps.config.cronSecret) {
        throw new AppError({
          statusCode: 503,
          code: "AUTOMATION_NOT_CONFIGURED",
          message: "NEWSLETTER_CRON_SECRET is not configured",
        });
      }
      const presentedSecret =
        req.header("x-newsletter-cron-secret") ?? req.header("x-cron-secret");
      if (!secretsMatch(presentedSecret, deps.config.cronSecret)) {
        throw new AppError({
          statusCode: 401,
          code: "CRON_UNAUTHORIZED",
          message: "Invalid cron secret",
        });
      }
      const body =
        req.body && typeof req.body === "object" && !Array.isArray(req.body)
          ? (req.body as Record<string, unknown>)
          : {};
      const result = await generateWeeklyDigest(deps, {
        send: true,
        batchSize: readBatchSize(body),
      });
      res.status(200).json(
        successEnvelope({
          httpStatus: 200,
          message: result.skipped
            ? "No new content since the last digest; nothing sent"
            : result.duplicate
              ? "Weekly digest already exists for this week"
              : "Weekly digest generated",
          data: result,
          code: result.skipped
            ? "NEWSLETTER_DIGEST_SKIPPED"
            : "NEWSLETTER_DIGEST_OK",
          requestId: req.requestId,
        }),
      );
    }),
  );

  return router;
};

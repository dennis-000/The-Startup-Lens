import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../config/auth/loadAuthConfig.js";
import { AppError } from "../../http/errors/AppError.js";
import { requireAdmin } from "../../http/middleware/auth/requireAdmin.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { readEmail } from "../../http/validation/email/readEmail.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";
import { readOptionalString } from "../../http/validation/readFields.js";
import { readPagination, readQueryString } from "../../http/validation/readQuery.js";
import { readUuid } from "../../http/validation/uuid/readUuid.js";
import {
  NEWSLETTER_SUBSCRIBER_STATUSES,
  type NewsletterSubscriber,
  type NewsletterSubscriberStatus,
} from "../subscribers/model/NewsletterSubscriber.js";
import {
  CAMPAIGN_KINDS,
  CAMPAIGN_STATUSES,
  DELIVERY_STATUSES,
  type CampaignKind,
  type CampaignStatus,
  type DeliveryStatus,
} from "./model.js";
import * as repo from "./repo.js";
import {
  generateWeeklyDigest,
  getCampaignOrThrow,
  newsletterStatus,
  previewCampaign,
  queueCampaign,
  sendCampaign,
  sendTestCampaign,
  type NewsletterDeps,
} from "./service.js";

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<void>;
const wrap =
  (handler: Handler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    void handler(req, res, next).catch(next);
  };

const ok = (
  req: Request,
  res: Response,
  message: string,
  data: unknown,
  code: string,
  httpStatus = 200,
  meta?: Record<string, unknown>,
): void => {
  res.status(httpStatus).json(
    successEnvelope({ httpStatus, message, data, code, requestId: req.requestId, meta }),
  );
};

const readEnumQuery = <T extends string>(
  req: Request,
  key: string,
  allowed: readonly T[],
): T | undefined => {
  const value = readQueryString(req, key);
  if (value === undefined) return undefined;
  if (!allowed.includes(value as T)) {
    throw new AppError({
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors: { [key]: [`Must be one of: ${allowed.join(", ")}`] },
    });
  }
  return value as T;
};

const subscriberFilters = (req: Request) => ({
  q: readQueryString(req, "q") ?? readQueryString(req, "search"),
  status: readEnumQuery<NewsletterSubscriberStatus>(
    req,
    "status",
    NEWSLETTER_SUBSCRIBER_STATUSES,
  ),
});

const csvCell = (value: string | undefined): string =>
  `"${(value ?? "").replaceAll('"', '""')}"`;

const subscribersCsv = (subscribers: NewsletterSubscriber[]): string => {
  const header =
    "id,email,name,status,source,created_at,confirmed_at,unsubscribed_at,updated_at";
  const lines = subscribers.map((s) =>
    [
      s.id, s.email, s.name, s.status, s.source,
      s.createdAt, s.confirmedAt, s.unsubscribedAt, s.updatedAt,
    ].map(csvCell).join(","),
  );
  return [header, ...lines].join("\n") + "\n";
};

type CampaignFields = {
  subject?: string;
  preheader?: string;
  bodyHtml?: string;
  bodyText?: string;
};

// Accept camelCase (frontend) and snake_case (admin entity forms) alike.
const readCampaignFields = (
  body: Record<string, unknown>,
  required: boolean,
): CampaignFields => {
  const pick = (...keys: string[]): string | undefined => {
    for (const key of keys) {
      const value = readOptionalString(body, key);
      if (value !== undefined) return value;
    }
    return undefined;
  };
  const fields: CampaignFields = {
    subject: pick("subject")?.slice(0, 200),
    preheader: pick("preheader")?.slice(0, 200),
    bodyHtml: pick("bodyHtml", "body_html", "html"),
    bodyText: pick("bodyText", "body_text", "text", "body", "content"),
  };
  if (required && !fields.subject) {
    throw new AppError({
      statusCode: 400, code: "VALIDATION_ERROR", message: "Validation failed",
      errors: { subject: ["This field is required"] },
    });
  }
  if (required && !fields.bodyHtml && !fields.bodyText) {
    throw new AppError({
      statusCode: 400, code: "VALIDATION_ERROR", message: "Validation failed",
      errors: { bodyText: ["Write a message body (HTML or plain text)"] },
    });
  }
  return fields;
};

const readBatchSize = (body: Record<string, unknown>): number | undefined => {
  const value = body.batchSize ?? body.limit;
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
};

// Admin newsletter API, mounted at /api/admin/newsletter ahead of the
// generic /api/admin/:entity routes. Every route requires a DB admin.
export const createNewsletterAdminRoutes = (
  pool: pg.Pool,
  auth: AuthConfig,
  deps: NewsletterDeps,
): Router => {
  const router = Router();
  router.use(requireAdmin(pool, auth));

  const statusHandler = wrap(async (req, res) => {
    ok(req, res, "Newsletter status loaded", await newsletterStatus(deps),
      "NEWSLETTER_STATUS_OK");
  });
  router.get("/", statusHandler);
  router.get("/status", statusHandler);

  // --- Subscribers -------------------------------------------------------
  router.get("/subscribers", wrap(async (req, res) => {
    const pagination = readPagination(req);
    const result = await repo.listSubscribers(
      pool, subscriberFilters(req), pagination.limit, pagination.offset,
    );
    ok(req, res, "Subscribers loaded", { subscribers: result.subscribers },
      "NEWSLETTER_SUBSCRIBERS_LISTED", 200,
      { total: result.total, limit: pagination.limit, page: pagination.page });
  }));

  // Registered before /subscribers/:id so "export" is not read as an id.
  router.get("/subscribers/export", wrap(async (req, res) => {
    const subscribers = await repo.exportSubscribers(pool, subscriberFilters(req));
    res
      .status(200)
      .setHeader("Content-Type", "text/csv; charset=utf-8")
      .setHeader(
        "Content-Disposition",
        'attachment; filename="newsletter-subscribers.csv"',
      )
      .send(subscribersCsv(subscribers));
  }));

  router.get("/subscribers/:id", wrap(async (req, res) => {
    const id = readUuid(req.params.id, "id");
    const found = await repo.findSubscriberById(pool, id);
    if (!found) {
      throw new AppError({
        statusCode: 404, code: "SUBSCRIBER_NOT_FOUND",
        message: "Subscriber not found",
      });
    }
    const { confirmTokenHash: _c, unsubscribeTokenHash: _u, ...subscriber } = found;
    ok(req, res, "Subscriber loaded", { subscriber }, "NEWSLETTER_SUBSCRIBER_OK");
  }));

  router.delete("/subscribers/:id", wrap(async (req, res) => {
    const id = readUuid(req.params.id, "id");
    if (!(await repo.deleteSubscriber(pool, id))) {
      throw new AppError({
        statusCode: 404, code: "SUBSCRIBER_NOT_FOUND",
        message: "Subscriber not found",
      });
    }
    ok(req, res, "Subscriber deleted", { deleted: true, id },
      "NEWSLETTER_SUBSCRIBER_DELETED");
  }));

  // --- Campaigns ---------------------------------------------------------
  router.get("/campaigns", wrap(async (req, res) => {
    const pagination = readPagination(req);
    const result = await repo.listCampaigns(
      pool,
      {
        status: readEnumQuery<CampaignStatus>(req, "status", CAMPAIGN_STATUSES),
        kind: readEnumQuery<CampaignKind>(req, "kind", CAMPAIGN_KINDS),
      },
      pagination.limit,
      pagination.offset,
    );
    ok(req, res, "Campaigns loaded", { campaigns: result.campaigns },
      "NEWSLETTER_CAMPAIGNS_LISTED", 200,
      { total: result.total, limit: pagination.limit, page: pagination.page });
  }));

  router.post("/campaigns", wrap(async (req, res) => {
    const fields = readCampaignFields(parseJsonObject(req.body), true);
    const campaign = await repo.createCampaign(pool, {
      subject: fields.subject as string,
      preheader: fields.preheader ?? "",
      bodyHtml: fields.bodyHtml ?? "",
      bodyText: fields.bodyText ?? "",
      kind: "manual",
      status: "draft",
      createdBy: req.auth?.id,
    });
    if (!campaign) {
      throw new AppError({
        statusCode: 500, code: "CAMPAIGN_CREATE_FAILED",
        message: "Could not create campaign",
      });
    }
    ok(req, res, "Campaign created", { campaign }, "NEWSLETTER_CAMPAIGN_CREATED", 201);
  }));

  router.get("/campaigns/:id", wrap(async (req, res) => {
    const campaign = await getCampaignOrThrow(deps, readUuid(req.params.id, "id"));
    const deliveryCounts = await repo.campaignDeliveryCounts(pool, campaign.id);
    ok(req, res, "Campaign loaded", { campaign: { ...campaign, deliveryCounts } },
      "NEWSLETTER_CAMPAIGN_OK");
  }));

  const updateHandler = wrap(async (req, res) => {
    const campaign = await getCampaignOrThrow(deps, readUuid(req.params.id, "id"));
    if (campaign.status !== "draft") {
      throw new AppError({
        statusCode: 409, code: "CAMPAIGN_NOT_EDITABLE",
        message: "Only draft campaigns can be edited",
      });
    }
    const fields = readCampaignFields(parseJsonObject(req.body), false);
    const updated = await repo.updateCampaign(pool, campaign.id, fields);
    ok(req, res, "Campaign updated", { campaign: updated },
      "NEWSLETTER_CAMPAIGN_UPDATED");
  });
  router.patch("/campaigns/:id", updateHandler);
  router.put("/campaigns/:id", updateHandler);

  router.delete("/campaigns/:id", wrap(async (req, res) => {
    const campaign = await getCampaignOrThrow(deps, readUuid(req.params.id, "id"));
    if (["sending", "sent", "partially_sent"].includes(campaign.status)) {
      throw new AppError({
        statusCode: 409, code: "CAMPAIGN_NOT_DELETABLE",
        message: "Sent campaigns are kept as delivery history and cannot be deleted",
      });
    }
    await repo.deleteCampaign(pool, campaign.id);
    ok(req, res, "Campaign deleted", { deleted: true, id: campaign.id },
      "NEWSLETTER_CAMPAIGN_DELETED");
  }));

  const previewHandler = wrap(async (req, res) => {
    const campaign = await getCampaignOrThrow(deps, readUuid(req.params.id, "id"));
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    const preview = previewCampaign(deps, campaign, readOptionalString(body, "name") ?? "");
    ok(req, res, "Campaign preview rendered", { preview },
      "NEWSLETTER_CAMPAIGN_PREVIEW");
  });
  router.get("/campaigns/:id/preview", previewHandler);
  router.post("/campaigns/:id/preview", previewHandler);

  router.post("/campaigns/:id/test", wrap(async (req, res) => {
    const campaign = await getCampaignOrThrow(deps, readUuid(req.params.id, "id"));
    const body = parseJsonObject(req.body);
    const result = await sendTestCampaign(
      deps, campaign, readEmail(body), readOptionalString(body, "name") ?? "",
    );
    ok(
      req, res,
      result.sent
        ? "Test email sent"
        : result.configured
          ? "Test email could not be sent"
          : "Email sending is not configured yet; no test email was sent",
      { test: result },
      result.sent ? "NEWSLETTER_TEST_SENT" : "NEWSLETTER_TEST_NOT_SENT",
    );
  }));

  router.post("/campaigns/:id/queue", wrap(async (req, res) => {
    const result = await queueCampaign(deps, readUuid(req.params.id, "id"));
    ok(req, res, "Campaign queued for active subscribers", result,
      "NEWSLETTER_CAMPAIGN_QUEUED");
  }));

  router.post("/campaigns/:id/send", wrap(async (req, res) => {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    const result = await sendCampaign(
      deps, readUuid(req.params.id, "id"), readBatchSize(body),
    );
    ok(
      req, res,
      result.configured
        ? `Campaign send processed: ${result.sent} sent, ${result.failed} failed, ${result.remaining} remaining`
        : "Email sending is not configured yet; deliveries are queued and nothing was sent",
      result,
      result.configured ? "NEWSLETTER_CAMPAIGN_SENT" : "NEWSLETTER_CAMPAIGN_QUEUED",
    );
  }));

  router.get("/campaigns/:id/deliveries", wrap(async (req, res) => {
    const campaign = await getCampaignOrThrow(deps, readUuid(req.params.id, "id"));
    const pagination = readPagination(req);
    const result = await repo.listDeliveries(
      pool,
      {
        campaignId: campaign.id,
        status: readEnumQuery<DeliveryStatus>(req, "status", DELIVERY_STATUSES),
      },
      pagination.limit,
      pagination.offset,
    );
    ok(req, res, "Deliveries loaded", { deliveries: result.deliveries },
      "NEWSLETTER_DELIVERIES_LISTED", 200,
      { total: result.total, limit: pagination.limit, page: pagination.page });
  }));

  router.get("/deliveries", wrap(async (req, res) => {
    const pagination = readPagination(req);
    const campaignId = readQueryString(req, "campaignId");
    const result = await repo.listDeliveries(
      pool,
      {
        campaignId: campaignId ? readUuid(campaignId, "campaignId") : undefined,
        status: readEnumQuery<DeliveryStatus>(req, "status", DELIVERY_STATUSES),
      },
      pagination.limit,
      pagination.offset,
    );
    ok(req, res, "Deliveries loaded", { deliveries: result.deliveries },
      "NEWSLETTER_DELIVERIES_LISTED", 200,
      { total: result.total, limit: pagination.limit, page: pagination.page });
  }));

  // --- Weekly digest (manual trigger; automation uses the cron endpoint) --
  const generateDigestHandler = wrap(async (req, res) => {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    const result = await generateWeeklyDigest(deps, {
      // Admin generation defaults to a reviewable draft; pass send:true
      // to queue/send immediately like the automation does.
      send: body.send === true,
      batchSize: readBatchSize(body),
      createdBy: req.auth?.id,
    });
    ok(
      req, res,
      result.skipped
        ? "No new content since the last digest; nothing generated"
        : result.duplicate
          ? "Weekly digest already exists for this week"
          : "Weekly digest generated",
      result,
      result.skipped ? "NEWSLETTER_DIGEST_SKIPPED" : "NEWSLETTER_DIGEST_OK",
      result.created ? 201 : 200,
    );
  });
  router.post("/generate-digest", generateDigestHandler);
  router.post("/generate-weekly-digest", generateDigestHandler);
  router.post("/weekly-digest/generate", generateDigestHandler);
  router.post("/digest/generate", generateDigestHandler);

  return router;
};

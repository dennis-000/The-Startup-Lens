import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../config/auth/loadAuthConfig.js";
import { AppError } from "../../http/errors/AppError.js";
import { requireAdmin } from "../../http/middleware/auth/requireAdmin.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";

export const SITE_CONTENT_KEYS = [
  "home.hero", "home.proof", "home.manifesto", "home.lenses", "home.journal",
  "home.faq", "home.closing", "stories.masthead", "stories.cta",
  "builders.masthead", "builders.cta", "startups.masthead", "startups.cta",
  "events.page", "founderDrops.page", "discover.page", "discover.services",
  "community.page", "submit.page", "about.masthead", "about.problem",
  "about.identity", "about.founder", "about.pillars", "about.cta",
  "contact.page", "global.footer", "global.nav", "global.socials",
] as const;

const MAX_CONTENT_BYTES = 64 * 1024;

const assertSafeContent = (value: unknown, path = "content"): void => {
  if (typeof value === "string") {
    if (value.length > 8000) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `${path} is too long` });
    return;
  }
  if (typeof value === "number" || typeof value === "boolean" || value === null) return;
  if (Array.isArray(value)) { value.forEach((item, i) => assertSafeContent(item, `${path}[${i}]`)); return; }
  if (typeof value === "object") {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (["__proto__", "constructor", "prototype"].includes(key)) {
        throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `Invalid content key ${key}` });
      }
      assertSafeContent(item, `${path}.${key}`);
    }
    return;
  }
  throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `${path} has an unsupported value` });
};

type Row = { key: string; section: string; content: Record<string, unknown>; updated_at: Date };

export const createSiteContentRoutes = (pool: pg.Pool, auth: AuthConfig): Router => {
  const router = Router();

  router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const keysParam = typeof req.query.keys === "string" ? req.query.keys.split(",").map((k) => k.trim()).filter(Boolean) : [];
      const result = keysParam.length
        ? await pool.query<Row>(`SELECT key, section, content, updated_at FROM site_content WHERE key = ANY($1::text[])`, [keysParam])
        : await pool.query<Row>(`SELECT key, section, content, updated_at FROM site_content ORDER BY key`);
      const content = Object.fromEntries(result.rows.map((row) => [row.key, row.content]));
      res.setHeader("Cache-Control", "public, max-age=60");
      res.json(successEnvelope({
        httpStatus: 200, message: "Site content loaded",
        data: { content, sections: result.rows },
        code: "SITE_CONTENT_OK", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.put("/:key", requireAdmin(pool, auth), async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = String(req.params.key);
      if (!(SITE_CONTENT_KEYS as readonly string[]).includes(key)) {
        throw new AppError({ statusCode: 400, code: "SITE_CONTENT_KEY_INVALID", message: "Unknown site content section" });
      }
      const body = parseJsonObject(req.body);
      const content = body.content;
      if (!content || typeof content !== "object" || Array.isArray(content)) {
        throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "content must be an object" });
      }
      assertSafeContent(content);
      if (Buffer.byteLength(JSON.stringify(content), "utf8") > MAX_CONTENT_BYTES) {
        throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Site content section is too large" });
      }
      const section = key.split(".")[0]!;
      const result = await pool.query<Row>(
        `INSERT INTO site_content (key, section, content, updated_by)
         VALUES ($1, $2, $3::jsonb, $4)
         ON CONFLICT (key) DO UPDATE SET content = EXCLUDED.content, section = EXCLUDED.section,
           updated_by = EXCLUDED.updated_by, updated_at = now()
         RETURNING key, section, content, updated_at`,
        [key, section, JSON.stringify(content), req.auth?.id ?? null],
      );
      res.json(successEnvelope({
        httpStatus: 200, message: "Site content saved",
        data: { section: result.rows[0] },
        code: "SITE_CONTENT_SAVED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.delete("/:key", requireAdmin(pool, auth), async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = String(req.params.key);
      await pool.query(`DELETE FROM site_content WHERE key = $1`, [key]);
      res.json(successEnvelope({
        httpStatus: 200, message: "Site content reset to defaults",
        data: { deleted: true, key },
        code: "SITE_CONTENT_DELETED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  return router;
};

import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../config/auth/loadAuthConfig.js";
import { AppError } from "../../http/errors/AppError.js";
import { requireAdmin } from "../../http/middleware/auth/requireAdmin.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";

type FieldType = "boolean" | "string" | "number" | "json" | "stringArray";
type EntityConfig = {
  table: string;
  orderBy: string;
  searchColumns: string[];
  patchFields: Record<string, FieldType>;
  createFields?: Record<string, FieldType>;
  requiredOnCreate?: string[];
  deletable: boolean;
};

// Identifiers below are hardcoded allowlists; user input only ever supplies
// values, never table or column names.
export const ADMIN_ENTITIES: Record<string, EntityConfig> = {
  users: {
    table: "users", orderBy: "created_at DESC", searchColumns: ["email", "display_name"],
    patchFields: { role: "string", display_name: "string" }, deletable: false,
  },
  builders: {
    table: "builders", orderBy: "featured DESC, created_at DESC", searchColumns: ["display_name", "username", "startup_name"],
    patchFields: { featured: "boolean", display_name: "string", role: "string", bio: "string", avatar_url: "string", badges: "stringArray" },
    deletable: true,
  },
  startups: {
    table: "startups", orderBy: "featured DESC, created_at DESC", searchColumns: ["name", "slug", "tagline"],
    patchFields: { featured: "boolean", status: "string", name: "string", slug: "string", tagline: "string", description: "string", problem: "string", solution: "string", category: "string", stage: "string", country: "string", city: "string", cover_image_url: "string", logo_url: "string", website_url: "string", source_url: "string" },
    createFields: { name: "string", slug: "string", tagline: "string", description: "string", problem: "string", solution: "string", category: "string", stage: "string", country: "string", city: "string", cover_image_url: "string", logo_url: "string", website_url: "string", source_url: "string", featured: "boolean", status: "string" },
    requiredOnCreate: ["name", "slug", "tagline", "description", "country"],
    deletable: true,
  },
  stories: {
    table: "stories", orderBy: "featured DESC, created_at DESC", searchColumns: ["title", "slug"],
    patchFields: { featured: "boolean", published: "boolean", title: "string", slug: "string", excerpt: "string", content: "string", cover_image_url: "string", category: "string", reading_time: "number", youtube_video_id: "string", video_url: "string", video_title: "string", video_source_url: "string", source_url: "string", author: "json" },
    createFields: { title: "string", slug: "string", excerpt: "string", content: "string", cover_image_url: "string", category: "string", reading_time: "number", featured: "boolean", published: "boolean", youtube_video_id: "string", video_url: "string", video_title: "string", video_source_url: "string", source_url: "string", author: "json" },
    requiredOnCreate: ["title", "slug", "excerpt", "content"],
    deletable: true,
  },
  "founder-drops": {
    table: "founder_drops", orderBy: "featured DESC, sort_order DESC, created_at DESC", searchColumns: ["title", "founder_name", "startup_name"],
    patchFields: { featured: "boolean", published: "boolean", title: "string", slug: "string", quote: "string", founder_name: "string", founder_role: "string", startup_name: "string", avatar_url: "string", video_thumbnail_url: "string", video_url: "string", duration: "string", source_url: "string", story_slug: "string", startup_slug: "string", sort_order: "number" },
    createFields: { title: "string", slug: "string", quote: "string", founder_name: "string", founder_role: "string", startup_name: "string", avatar_url: "string", video_thumbnail_url: "string", video_url: "string", duration: "string", source_url: "string", story_slug: "string", startup_slug: "string", sort_order: "number", featured: "boolean", published: "boolean" },
    requiredOnCreate: ["title", "slug", "quote", "founder_name", "founder_role", "startup_name"],
    deletable: true,
  },
  events: {
    table: "events", orderBy: "featured DESC, created_at DESC", searchColumns: ["title", "location", "country"],
    patchFields: { featured: "boolean", published: "boolean", title: "string", date: "string", time: "string", location: "string", country: "string", type: "string", category: "string", description: "string", flyer_url: "string", registration_url: "string", registration_platform: "string", source_url: "string" },
    createFields: { title: "string", date: "string", time: "string", location: "string", country: "string", type: "string", category: "string", description: "string", flyer_url: "string", registration_url: "string", registration_platform: "string", source_url: "string", featured: "boolean", published: "boolean" },
    requiredOnCreate: ["title", "date", "location", "country", "description"],
    deletable: true,
  },
  portfolio: {
    table: "portfolio_items", orderBy: "featured DESC, sort_order DESC, created_at DESC", searchColumns: ["title", "slug", "category", "client_name"],
    patchFields: { featured: "boolean", published: "boolean", title: "string", slug: "string", category: "string", summary: "string", description: "string", client_name: "string", location: "string", image_url: "string", video_url: "string", story_slug: "string", delivered_items: "stringArray", sort_order: "number" },
    createFields: { title: "string", slug: "string", category: "string", summary: "string", description: "string", client_name: "string", location: "string", image_url: "string", video_url: "string", story_slug: "string", delivered_items: "stringArray", sort_order: "number", featured: "boolean", published: "boolean" },
    requiredOnCreate: ["title", "slug"],
    deletable: true,
  },
  submissions: {
    table: "submissions", orderBy: "created_at DESC", searchColumns: ["title", "submitter_name", "contact_email"],
    patchFields: { status: "string" }, deletable: true,
  },
  contact: {
    table: "contact_messages", orderBy: "created_at DESC", searchColumns: ["name", "email", "subject", "message"],
    patchFields: {}, deletable: true,
  },
  newsletter: {
    table: "newsletter_subscribers", orderBy: "created_at DESC", searchColumns: ["email", "name", "source", "status"],
    patchFields: { name: "string" }, deletable: true,
  },
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const configFor = (entity: string): EntityConfig => {
  const config = ADMIN_ENTITIES[entity];
  if (!config) throw new AppError({ statusCode: 404, code: "ADMIN_ENTITY_NOT_FOUND", message: "Unknown admin section" });
  return config;
};

const coerce = (field: string, type: FieldType, value: unknown): unknown => {
  if (value === null) return null;
  if (type === "boolean" && typeof value === "boolean") return value;
  if (type === "string" && typeof value === "string") return value.trim();
  if (type === "number" && typeof value === "number" && Number.isFinite(value)) return value;
  if (type === "number" && typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value);
  if (type === "stringArray" && Array.isArray(value) && value.every((v) => typeof v === "string")) return field === "delivered_items" ? JSON.stringify(value) : value;
  if (type === "json" && typeof value === "object") return JSON.stringify(value);
  if (field === "delivered_items" && typeof value === "string") return JSON.stringify(value.split(/\r?\n|,/).map((v) => v.trim()).filter(Boolean));
  throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `Field ${field} has the wrong type`, errors: { [field]: ["Wrong type"] } });
};

const pickFields = (body: Record<string, unknown>, fields: Record<string, FieldType>): [string[], unknown[]] => {
  const columns: string[] = [];
  const values: unknown[] = [];
  for (const [field, type] of Object.entries(fields)) {
    if (field in body) { columns.push(field); values.push(coerce(field, type, body[field])); }
  }
  return [columns, values];
};

const stripSecrets = (entity: string, row: Record<string, unknown>): Record<string, unknown> => {
  if (entity === "users") {
    const { password_hash: _ignored, ...rest } = row;
    return rest;
  }
  if (entity === "newsletter") {
    // Token hashes must never leave the API, even to admins.
    const {
      confirm_token_hash: _confirm,
      unsubscribe_token_hash: _unsubscribe,
      ...rest
    } = row;
    return rest;
  }
  return row;
};

// The frontend sends camelCase for founder-drop links; the generic admin
// allowlist is snake_case. Accept both, snake_case wins if both are sent.
const normalizeAdminBody = (
  entity: string,
  body: Record<string, unknown>,
): Record<string, unknown> => {
  if (entity !== "founder-drops") return body;
  const aliases: Record<string, string> = {
    storySlug: "story_slug",
    startupSlug: "startup_slug",
    sourceUrl: "source_url",
    sortOrder: "sort_order",
  };
  const normalized = { ...body };
  for (const [camel, snake] of Object.entries(aliases)) {
    if (normalized[snake] === undefined && normalized[camel] !== undefined) {
      normalized[snake] = normalized[camel];
    }
    delete normalized[camel];
  }
  return normalized;
};

export const createAdminRoutes = (pool: pg.Pool, auth: AuthConfig): Router => {
  const router = Router();
  router.use(requireAdmin(pool, auth));

  router.get("/overview", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const counts = await pool.query<Record<string, string>>(`
        SELECT
          (SELECT COUNT(*) FROM users) AS users,
          (SELECT COUNT(*) FROM users WHERE role = 'admin') AS admins,
          (SELECT COUNT(*) FROM builders) AS builders,
          (SELECT COUNT(*) FROM builders WHERE featured) AS featured_builders,
          (SELECT COUNT(*) FROM startups) AS startups,
          (SELECT COUNT(*) FROM startups WHERE status = 'pending') AS pending_startups,
          (SELECT COUNT(*) FROM startups WHERE status = 'published') AS published_startups,
          (SELECT COUNT(*) FROM stories) AS stories,
          (SELECT COUNT(*) FROM stories WHERE published) AS published_stories,
          (SELECT COUNT(*) FROM founder_drops) AS founder_drops,
          (SELECT COUNT(*) FROM events) AS events,
          (SELECT COUNT(*) FROM portfolio_items) AS portfolio_items,
          (SELECT COUNT(*) FROM submissions) AS submissions,
          (SELECT COUNT(*) FROM submissions WHERE status = 'pending') AS pending_submissions,
          (SELECT COUNT(*) FROM story_submissions WHERE status = 'pending') AS pending_story_submissions,
          (SELECT COUNT(*) FROM contact_messages) AS contact_messages,
          (SELECT COUNT(*) FROM newsletter_subscribers) AS newsletter_subscribers,
          (SELECT COUNT(*) FROM newsletter_subscribers WHERE status = 'active') AS newsletter_active_subscribers,
          (SELECT COUNT(*) FROM newsletter_subscribers WHERE status = 'pending') AS newsletter_pending_subscribers,
          (SELECT COUNT(*) FROM newsletter_campaigns) AS newsletter_campaigns,
          (SELECT COUNT(*) FROM site_content) AS site_content_sections,
          (SELECT COUNT(*) FROM media_assets) AS media_assets
      `);
      const recent = await pool.query(
        `SELECT id, email, display_name, provider, role, created_at FROM users ORDER BY created_at DESC LIMIT 8`,
      );
      const overview = Object.fromEntries(
        Object.entries(counts.rows[0] ?? {}).map(([key, value]) => [key, Number(value ?? 0)]),
      );
      res.json(successEnvelope({
        httpStatus: 200, message: "Admin overview loaded",
        data: { overview, recentUsers: recent.rows },
        code: "ADMIN_OVERVIEW_OK", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });


  // --- Story submission moderation (before generic /:entity routes) ---
  const slugify = (value: string): string =>
    value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "story";
  const youtubeId = (url: string): string | null => {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : null;
  };

  router.get("/story-submissions", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = typeof req.query.status === "string" ? req.query.status : "";
      const result = await pool.query(
        `SELECT * FROM story_submissions
         WHERE ($1::text = '' OR status = $1)
         ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 200`,
        [status],
      );
      res.json(successEnvelope({
        httpStatus: 200, message: "Story submissions loaded",
        data: { items: result.rows }, code: "ADMIN_LIST_OK", requestId: req.requestId,
        meta: { total: result.rows.length },
      }));
    } catch (error) { next(error); }
  });

  router.patch("/story-submissions/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      if (!UUID_RE.test(id)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Invalid id" });
      const body = parseJsonObject(req.body);
      const fields: Record<string, FieldType> = {
        title: "string", founder_name: "string", startup_name: "string", category: "string",
        excerpt: "string", body: "string", author_name: "string", city: "string", country: "string",
        website_url: "string", source_url: "string", video_url: "string", cover_image_url: "string",
      };
      const [columns, values] = pickFields(body, fields);
      if (typeof body.status === "string" && ["pending", "reviewed", "rejected"].includes(body.status)) {
        columns.push("status"); values.push(body.status);
      }
      if (columns.length === 0) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No editable fields supplied" });
      const assignments = columns.map((column, i) => `${column} = $${i + 2}`).join(", ");
      const result = await pool.query(
        `UPDATE story_submissions SET ${assignments}, updated_at = now(), reviewed_at = now()
         WHERE id = $1 AND created_story_id IS NULL RETURNING *`,
        [id, ...values],
      );
      if (!result.rows[0]) throw new AppError({ statusCode: 404, code: "ADMIN_ITEM_NOT_FOUND", message: "Submission not found or already approved" });
      res.json(successEnvelope({
        httpStatus: 200, message: "Story submission updated",
        data: { item: result.rows[0] }, code: "ADMIN_UPDATED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.post("/story-submissions/:id/approve", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      if (!UUID_RE.test(id)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Invalid id" });
      const body = parseJsonObject(req.body);
      const publish = body.publish !== false;
      const found = await pool.query(`SELECT * FROM story_submissions WHERE id = $1`, [id]);
      const sub = found.rows[0] as Record<string, string> | undefined;
      if (!sub) throw new AppError({ statusCode: 404, code: "ADMIN_ITEM_NOT_FOUND", message: "Submission not found" });
      if (sub.created_story_id) {
        throw new AppError({ statusCode: 409, code: "ALREADY_APPROVED", message: "This submission was already approved; edit the story instead of approving again" });
      }
      const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : sub.title;
      const excerpt = typeof body.excerpt === "string" && body.excerpt.trim() ? body.excerpt.trim() : (sub.excerpt || sub.body.slice(0, 220));
      const content = typeof body.body === "string" && body.body.trim() ? body.body.trim() : sub.body;
      const videoUrl = typeof body.video_url === "string" ? body.video_url.trim() : sub.video_url;
      const cover = typeof body.cover_image_url === "string" ? body.cover_image_url.trim() : sub.cover_image_url;
      const category = ["founder", "startup", "ecosystem", "insight"].includes(sub.category) ? sub.category : "founder";
      let slug = slugify(title);
      const clash = await pool.query(`SELECT 1 FROM stories WHERE slug = $1`, [slug]);
      if (clash.rows[0]) slug = `${slug}-${id.slice(0, 8)}`;
      const author = JSON.stringify({
        name: sub.author_name,
        role: [sub.founder_name, sub.startup_name].filter(Boolean).join(" · ") || "Contributor",
        avatarUrl: "",
      });
      const created = await pool.query(
        `INSERT INTO stories (title, slug, excerpt, content, cover_image_url, youtube_video_id, video_url,
           video_title, video_source_url, author, category, reading_time, featured, published, source_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::story_category,$12,false,$13,$14) RETURNING *`,
        [title, slug, excerpt, content, cover || "", youtubeId(videoUrl || ""), videoUrl || null,
         videoUrl ? title : null, videoUrl || null, author, category,
         Math.max(1, Math.round(content.split(/\s+/).length / 200)), publish,
         sub.source_url || sub.website_url || null],
      );
      const story = created.rows[0] as Record<string, unknown>;
      const updated = await pool.query(
        `UPDATE story_submissions SET status = 'approved', created_story_id = $2,
           reviewed_at = now(), updated_at = now()
         WHERE id = $1 AND created_story_id IS NULL RETURNING *`,
        [id, story.id],
      );
      if (!updated.rows[0]) {
        // Lost a race with another approval: remove the duplicate we just made.
        await pool.query(`DELETE FROM stories WHERE id = $1`, [story.id]);
        throw new AppError({ statusCode: 409, code: "ALREADY_APPROVED", message: "This submission was already approved" });
      }
      res.status(201).json(successEnvelope({
        httpStatus: 201,
        message: publish ? "Approved and published" : "Approved as draft",
        data: { item: updated.rows[0], story },
        code: "STORY_SUBMISSION_APPROVED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.delete("/story-submissions/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      if (!UUID_RE.test(id)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Invalid id" });
      const result = await pool.query(`DELETE FROM story_submissions WHERE id = $1`, [id]);
      if ((result.rowCount ?? 0) === 0) throw new AppError({ statusCode: 404, code: "ADMIN_ITEM_NOT_FOUND", message: "Submission not found" });
      res.json(successEnvelope({
        httpStatus: 200, message: "Story submission deleted",
        data: { deleted: true, id }, code: "ADMIN_DELETED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.get("/:entity", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entity = String(req.params.entity);
      const config = configFor(entity);
      const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
      const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
      const where = q && config.searchColumns.length
        ? `WHERE (${config.searchColumns.map((c) => `${c} ILIKE '%' || $1 || '%'` ).join(" OR ")})`
        : "";
      const params: unknown[] = q ? [q, limit] : [limit];
      const result = await pool.query(
        `SELECT * FROM ${config.table} ${where} ORDER BY ${config.orderBy} LIMIT $${params.length}`,
        params,
      );
      res.json(successEnvelope({
        httpStatus: 200, message: `${entity} loaded`,
        data: { items: result.rows.map((row) => stripSecrets(entity, row as Record<string, unknown>)) },
        code: "ADMIN_LIST_OK", requestId: req.requestId,
        meta: { total: result.rows.length },
      }));
    } catch (error) { next(error); }
  });

  router.post("/:entity", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entity = String(req.params.entity);
      const config = configFor(entity);
      if (!config.createFields) throw new AppError({ statusCode: 400, code: "ADMIN_CREATE_UNSUPPORTED", message: `Creating ${entity} here is not supported` });
      const body = normalizeAdminBody(entity, parseJsonObject(req.body));
      for (const field of config.requiredOnCreate ?? []) {
        if (typeof body[field] !== "string" || !(body[field] as string).trim()) {
          throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `${field} is required`, errors: { [field]: ["Required"] } });
        }
      }
      const [columns, values] = pickFields(body, config.createFields);
      // Schema defaults for fields the admin form may omit.
      const defaults: Record<string, Record<string, unknown>> = {
        stories: { category: "founder", reading_time: 4, cover_image_url: "", author: JSON.stringify({ name: "The Startup Lens", role: "Editorial", avatarUrl: "" }) },
        startups: { problem: "", solution: "", category: "AI", stage: "Launched", status: "published", founders: "[]" },
        "founder-drops": { avatar_url: "", video_thumbnail_url: "", duration: "", story_slug: "", startup_slug: "", sort_order: 0 },
        events: { time: "", type: "In-Person", category: "Meetup", flyer_url: "", registration_url: "", registration_platform: "" },
        portfolio: { category: "Documentary", summary: "", description: "", client_name: "", location: "", image_url: "", video_url: "", story_slug: "", delivered_items: "[]", sort_order: 0, featured: false, published: true },
      };
      for (const [field, value] of Object.entries(defaults[entity] ?? {})) {
        if (!columns.includes(field)) { columns.push(field); values.push(value); }
      }
      if (entity === "startups" && !columns.includes("founder_uid")) {
        columns.push("founder_uid");
        values.push(req.auth?.id);
      }
      const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
      const result = await pool.query(
        `INSERT INTO ${config.table} (${columns.join(", ")}) VALUES (${placeholders}) RETURNING *`,
        values,
      );
      res.status(201).json(successEnvelope({
        httpStatus: 201, message: `${entity} created`,
        data: { item: stripSecrets(entity, result.rows[0] as Record<string, unknown>) },
        code: "ADMIN_CREATED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.patch("/:entity/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entity = String(req.params.entity);
      const id = String(req.params.id);
      const config = configFor(entity);
      if (!UUID_RE.test(id)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Invalid id" });
      if (entity === "users" && req.auth?.id === id && parseJsonObject(req.body).role === "builder") {
        throw new AppError({ statusCode: 400, code: "ADMIN_SELF_DEMOTE", message: "You cannot remove your own admin access" });
      }
      const [columns, values] = pickFields(normalizeAdminBody(entity, parseJsonObject(req.body)), config.patchFields);
      if (columns.length === 0) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No editable fields supplied" });
      const assignments = columns.map((column, i) => `${column} = $${i + 2}`).join(", ");
      const touch = ["builders", "startups", "stories", "portfolio"].includes(entity) ? ", updated_at = now()" : "";
      const result = await pool.query(
        `UPDATE ${config.table} SET ${assignments}${touch} WHERE id = $1 RETURNING *`,
        [id, ...values],
      );
      if (!result.rows[0]) throw new AppError({ statusCode: 404, code: "ADMIN_ITEM_NOT_FOUND", message: "Item not found" });
      res.json(successEnvelope({
        httpStatus: 200, message: `${entity} updated`,
        data: { item: stripSecrets(entity, result.rows[0] as Record<string, unknown>) },
        code: "ADMIN_UPDATED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.delete("/:entity/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entity = String(req.params.entity);
      const id = String(req.params.id);
      const config = configFor(entity);
      if (!config.deletable) throw new AppError({ statusCode: 400, code: "ADMIN_DELETE_UNSUPPORTED", message: `Deleting ${entity} here is not supported` });
      if (!UUID_RE.test(id)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Invalid id" });
      const result = await pool.query(`DELETE FROM ${config.table} WHERE id = $1`, [id]);
      if ((result.rowCount ?? 0) === 0) throw new AppError({ statusCode: 404, code: "ADMIN_ITEM_NOT_FOUND", message: "Item not found" });
      res.json(successEnvelope({
        httpStatus: 200, message: `${entity} deleted`,
        data: { deleted: true, id },
        code: "ADMIN_DELETED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  return router;
};

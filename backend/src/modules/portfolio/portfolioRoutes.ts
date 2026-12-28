import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import { AppError } from "../../http/errors/AppError.js";
import { successEnvelope } from "../../http/response/envelope.js";

type Row = Record<string, unknown>;
const mapItem = (row: Row) => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  category: row.category,
  summary: row.summary,
  description: row.description,
  clientName: row.client_name,
  location: row.location,
  imageUrl: row.image_url,
  videoUrl: row.video_url,
  storySlug: row.story_slug,
  deliveredItems: Array.isArray(row.delivered_items) ? row.delivered_items : [],
  featured: Boolean(row.featured),
  published: Boolean(row.published),
  sortOrder: Number(row.sort_order ?? 0),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const createPortfolioRoutes = (pool: pg.Pool): Router => {
  const router = Router();
  router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
      const result = await pool.query(
        `SELECT * FROM portfolio_items WHERE published = true
         ORDER BY featured DESC, sort_order DESC, created_at DESC LIMIT $1`,
        [limit],
      );
      res.json(successEnvelope({
        httpStatus: 200, message: "Portfolio loaded",
        data: { items: result.rows.map((r) => mapItem(r as Row)) },
        code: "PORTFOLIO_LISTED", requestId: req.requestId,
        meta: { total: result.rows.length },
      }));
    } catch (error) { next(error); }
  });
  router.get("/:slug", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await pool.query(
        `SELECT * FROM portfolio_items WHERE slug = $1 AND published = true LIMIT 1`,
        [String(req.params.slug)],
      );
      if (!result.rows[0]) throw new AppError({ statusCode: 404, code: "PORTFOLIO_NOT_FOUND", message: "Portfolio item not found" });
      res.json(successEnvelope({
        httpStatus: 200, message: "Portfolio item loaded",
        data: { item: mapItem(result.rows[0] as Row) },
        code: "PORTFOLIO_OK", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });
  return router;
};

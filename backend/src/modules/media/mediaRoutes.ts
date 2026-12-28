import { createHash } from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../config/auth/loadAuthConfig.js";
import { AppError } from "../../http/errors/AppError.js";
import { requireAuth } from "../../http/middleware/auth/requireAuth.js";
import { requireAdmin } from "../../http/middleware/auth/requireAdmin.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";
import { readRequiredString } from "../../http/validation/readFields.js";

export const MAX_AVATAR_BYTES = 768 * 1024;
export const MAX_ADMIN_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const sniffContentType = (data: Buffer): string | null => {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
};

export const parseImageUpload = (contentType: string, dataBase64: string, maxBytes = MAX_AVATAR_BYTES, label = "Profile picture"): Buffer => {
  if (!ALLOWED_TYPES.has(contentType)) {
    throw new AppError({ statusCode: 400, code: "INVALID_IMAGE_TYPE", message: `${label} must be a JPEG, PNG or WebP image` });
  }
  const cleaned = dataBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s/g, "");
  if (!cleaned || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    throw new AppError({ statusCode: 400, code: "INVALID_IMAGE_DATA", message: `${label} data is invalid` });
  }
  const data = Buffer.from(cleaned, "base64");
  if (data.length === 0 || data.length > maxBytes) {
    throw new AppError({ statusCode: 400, code: "IMAGE_TOO_LARGE", message: `${label} must be ${Math.round(maxBytes / 1024)} KB or smaller` });
  }
  // Never trust the declared type alone: the bytes must match it.
  if (sniffContentType(data) !== contentType) {
    throw new AppError({ statusCode: 400, code: "INVALID_IMAGE_DATA", message: `${label} data does not match its image type` });
  }
  return data;
};

export const parseAvatarUpload = (contentType: string, dataBase64: string): Buffer =>
  parseImageUpload(contentType, dataBase64, MAX_AVATAR_BYTES, "Profile picture");

const mediaUrl = (req: Request, id: string): string => {
  const proto = (req.headers["x-forwarded-proto"] as string | undefined)?.split(",")[0] || req.protocol;
  return `${proto}://${req.get("host")}/api/media/${id}`;
};

export const createMediaRoutes = (pool: pg.Pool, auth: AuthConfig): Router => {
  const router = Router();

  router.post("/avatar", requireAuth(auth), async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.auth) throw new AppError({ statusCode: 401, code: "AUTH_REQUIRED", message: "Authentication required" });
      const body = parseJsonObject(req.body);
      const contentType = readRequiredString(body, "contentType");
      const data = parseAvatarUpload(contentType, readRequiredString(body, "dataBase64"));

      const inserted = await pool.query<{ id: string }>(
        `INSERT INTO media_assets (owner_user_id, kind, content_type, byte_size, data)
         VALUES ($1, 'avatar', $2, $3, $4) RETURNING id`,
        [req.auth.id, contentType, data.length, data],
      );
      const id = inserted.rows[0]!.id;
      const url = mediaUrl(req, id);

      // If a builder profile already exists, point it at the new picture and
      // drop the owner's older avatar assets so storage stays one-per-builder.
      const updated = await pool.query(
        `UPDATE builders SET avatar_url = $2, updated_at = now() WHERE user_id = $1 RETURNING id`,
        [req.auth.id, url],
      );
      if ((updated.rowCount ?? 0) > 0) {
        await pool.query(
          `DELETE FROM media_assets WHERE owner_user_id = $1 AND kind = 'avatar' AND id <> $2`,
          [req.auth.id, id],
        );
      }

      res.status(201).json(successEnvelope({
        httpStatus: 201,
        message: "Profile picture saved",
        data: { media: { id, url, contentType, byteSize: data.length } },
        code: "MEDIA_AVATAR_SAVED",
        requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });


  // Admin image upload for event flyers / portfolio pictures. Stored in
  // media_assets like avatars; returns a public URL to save on the record.
  router.post("/admin-upload", requireAdmin(pool, auth), async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.auth) throw new AppError({ statusCode: 401, code: "AUTH_REQUIRED", message: "Authentication required" });
      const body = parseJsonObject(req.body);
      const contentType = readRequiredString(body, "contentType");
      const kind = typeof body.kind === "string" && /^[a-z-]{2,30}$/.test(body.kind) ? body.kind : "admin-image";
      const data = parseImageUpload(contentType, readRequiredString(body, "dataBase64"), MAX_ADMIN_IMAGE_BYTES, "Image");
      const inserted = await pool.query<{ id: string }>(
        `INSERT INTO media_assets (owner_user_id, kind, content_type, byte_size, data)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [req.auth.id, kind, contentType, data.length, data],
      );
      const id = inserted.rows[0]!.id;
      res.status(201).json(successEnvelope({
        httpStatus: 201, message: "Image uploaded",
        data: { media: { id, url: mediaUrl(req, id), contentType, byteSize: data.length } },
        code: "MEDIA_ADMIN_IMAGE_SAVED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id ?? "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        throw new AppError({ statusCode: 404, code: "MEDIA_NOT_FOUND", message: "Image not found" });
      }
      const result = await pool.query<{ content_type: string; data: Buffer; byte_size: number }>(
        `SELECT content_type, data, byte_size FROM media_assets WHERE id = $1 LIMIT 1`,
        [id],
      );
      const row = result.rows[0];
      if (!row) throw new AppError({ statusCode: 404, code: "MEDIA_NOT_FOUND", message: "Image not found" });
      const etag = `"${createHash("sha256").update(row.data).digest("hex")}"`;
      res.setHeader("Content-Type", row.content_type);
      res.setHeader("Content-Length", String(row.byte_size));
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.setHeader("ETag", etag);
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (req.headers["if-none-match"] === etag) { res.status(304).end(); return; }
      res.status(200).send(row.data);
    } catch (error) { next(error); }
  });

  return router;
};

import { Router, type NextFunction, type Request, type Response } from "express";
import type pg from "pg";
import { AppError } from "../../http/errors/AppError.js";
import { successEnvelope } from "../../http/response/envelope.js";
import { parseJsonObject } from "../../http/validation/parseJsonBody.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CATEGORIES = ["founder", "startup", "ecosystem", "insight"];

const str = (body: Record<string, unknown>, key: string, max: number): string => {
  const value = typeof body[key] === "string" ? (body[key] as string).trim() : "";
  if (value.length > max) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `${key} is too long`, errors: { [key]: [`Keep under ${max} characters`] } });
  return value;
};

const optionalUrl = (body: Record<string, unknown>, key: string): string => {
  const value = str(body, key, 500);
  if (!value) return "";
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("protocol");
  } catch {
    throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: `${key} must be a valid link`, errors: { [key]: ["Enter a full https:// link"] } });
  }
  return value;
};

// Public story submissions are moderated: they land as `pending` and only an
// admin approval creates a story. Nothing submitted here is ever public.
export const createStorySubmissionsRoutes = (pool: pg.Pool): Router => {
  const router = Router();

  router.post("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = parseJsonObject(req.body);
      // Honeypot: real people never fill the hidden "company" field.
      if (typeof body.company === "string" && body.company.trim()) {
        res.status(201).json(successEnvelope({
          httpStatus: 201, message: "Story submitted for review",
          data: { status: "pending" }, code: "STORY_SUBMISSION_RECEIVED", requestId: req.requestId,
        }));
        return;
      }
      const title = str(body, "title", 180);
      const storyBody = str(body, "body", 20000);
      const authorName = str(body, "authorName", 120);
      const contactEmail = str(body, "contactEmail", 200).toLowerCase();
      const category = str(body, "category", 40) || "founder";
      if (title.length < 8) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Give your story a clear title", errors: { title: ["At least 8 characters"] } });
      if (storyBody.length < 200) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Tell us more of the story", errors: { body: ["At least 200 characters so we can review it properly"] } });
      if (!authorName) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Your name is required", errors: { authorName: ["Required"] } });
      if (!EMAIL_RE.test(contactEmail)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Enter a valid contact email", errors: { contactEmail: ["Invalid email"] } });
      if (!CATEGORIES.includes(category)) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Pick a category", errors: { category: ["Unknown category"] } });
      if (body.consent !== true) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Please confirm accuracy and permission to publish", errors: { consent: ["Required"] } });

      const result = await pool.query(
        `INSERT INTO story_submissions
           (title, founder_name, startup_name, category, excerpt, body, author_name, contact_email,
            city, country, website_url, source_url, video_url, cover_image_url, consent, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,true,'pending')
         RETURNING id, status, created_at`,
        [
          title, str(body, "founderName", 120), str(body, "startupName", 120), category,
          str(body, "excerpt", 400), storyBody, authorName, contactEmail,
          str(body, "city", 80), str(body, "country", 80),
          optionalUrl(body, "websiteUrl"), optionalUrl(body, "sourceUrl"),
          optionalUrl(body, "videoUrl"), optionalUrl(body, "coverImageUrl"),
        ],
      );
      res.status(201).json(successEnvelope({
        httpStatus: 201,
        message: "Story submitted. It goes to our admin review first and is not published automatically.",
        data: { submission: result.rows[0] },
        code: "STORY_SUBMISSION_RECEIVED", requestId: req.requestId,
      }));
    } catch (error) { next(error); }
  });

  return router;
};

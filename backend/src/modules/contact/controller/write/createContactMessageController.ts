import type { NextFunction, Request, Response } from "express";
import type pg from "pg";
import { successEnvelope } from "../../../../http/response/envelope.js";
import { readEmail } from "../../../../http/validation/email/readEmail.js";
import { parseJsonObject } from "../../../../http/validation/parseJsonBody.js";
import { readOptionalString, readRequiredString } from "../../../../http/validation/readFields.js";
import { createContactMessage } from "../../service/write/createContactMessage.js";

export const createContactMessageController = (pool: pg.Pool) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = parseJsonObject(req.body);
      const message = await createContactMessage(pool, {
        name: readRequiredString(body, "name"),
        email: readEmail(body),
        subject: readOptionalString(body, "subject")?.slice(0, 200),
        message: readRequiredString(body, "message"),
      });

      res.status(201).json(
        successEnvelope({
          httpStatus: 201,
          message: "Message received",
          data: { message },
          code: "CONTACT_MESSAGE_CREATED",
          requestId: req.requestId,
        }),
      );
    } catch (error) {
      next(error);
    }
  };
};

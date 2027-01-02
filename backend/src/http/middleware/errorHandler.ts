import type { NextFunction, Request, Response } from "express";
import { isInvalidTextRepresentation } from "../../db/errors/isInvalidTextRepresentation.js";
import { AppError } from "../errors/AppError.js";
import { fallbackErrors } from "../errors/fallbackErrors.js";
import { errorEnvelope } from "../response/envelope.js";

// Central error boundary. Controllers throw/forward errors; this is the only place
// that shapes the HTTP error response so the envelope stays consistent.
export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const requestId = req.requestId ?? "unknown-request";

  if (error instanceof AppError) {
    res.status(error.statusCode).json(
      errorEnvelope({
        httpStatus: error.statusCode,
        message: error.message,
        code: error.code,
        requestId,
        errors: error.errors ?? fallbackErrors(error.code, error.statusCode),
      }),
    );
    return;
  }

  const bodyError = error as { type?: string; status?: number; statusCode?: number };
  if (error instanceof SyntaxError && (bodyError.status === 400 || bodyError.statusCode === 400 || "body" in error)) {
    res.status(400).json(errorEnvelope({
      httpStatus: 400,
      message: "Malformed JSON in request body",
      code: "INVALID_JSON",
      requestId,
      errors: { body: ["Request body must be valid JSON."] },
    }));
    return;
  }
  if (bodyError.type === "entity.too.large") {
    res.status(413).json(errorEnvelope({
      httpStatus: 413,
      message: "Request body too large",
      code: "PAYLOAD_TOO_LARGE",
      requestId,
      errors: { body: ["Request body is too large."] },
    }));
    return;
  }

  if (isInvalidTextRepresentation(error)) {
    res.status(400).json(
      errorEnvelope({
        httpStatus: 400,
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        requestId,
        errors: { id: ["Must be a valid UUID or enum value"] },
      }),
    );
    return;
  }

  // Unknown errors become a generic 500. We don't leak internals to clients;
  // the request ID gives us a handle to correlate logs later.
  res.status(500).json(
    errorEnvelope({
      httpStatus: 500,
      message: "Internal server error",
      code: "INTERNAL_SERVER_ERROR",
      requestId,
      errors: fallbackErrors("INTERNAL_SERVER_ERROR", 500),
    }),
  );
};

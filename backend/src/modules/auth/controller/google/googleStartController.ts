import type { NextFunction, Request, Response } from "express";
import type { AuthConfig } from "../../../../config/auth/loadAuthConfig.js";
import { AppError } from "../../../../http/errors/AppError.js";
import { successEnvelope } from "../../../../http/response/envelope.js";
import { buildGoogleAuthUrl } from "../../google/oauth/buildGoogleAuthUrl.js";
import {
  createGoogleOAuthState,
  googleOAuthNonceCookieName,
  googleOAuthNonceCookieOptions,
  sanitizeGoogleNextPath,
} from "../../google/oauth/googleOAuthState.js";

const unavailableError = () =>
  new AppError({
    statusCode: 503,
    code: "GOOGLE_SIGN_IN_UNAVAILABLE",
    message: "Google sign-in is unavailable right now.",
    errors: { google: ["Please try again in a moment."] },
  });

// Start returns the Google authorization URL in the response envelope so the
// frontend only has to render a custom button and navigate on success. The
// full callback URL comes from env and must match Google Cloud's redirect URI.
export const googleStartController = (auth: AuthConfig) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (
        !auth.googleClientId ||
        !auth.googleClientSecret ||
        !auth.googleRedirectUri ||
        !auth.appUrl
      ) {
        throw unavailableError();
      }

      const rawNext =
        typeof req.query.next === "string" ? req.query.next : undefined;
      const nextPath = sanitizeGoogleNextPath(rawNext);
      const { state, nonce } = createGoogleOAuthState(auth, nextPath);

      res.cookie(
        googleOAuthNonceCookieName,
        nonce,
        googleOAuthNonceCookieOptions(auth),
      );

      res.status(200).json(
        successEnvelope({
          httpStatus: 200,
          message: "Google authorization URL created",
          data: { redirect_uri: buildGoogleAuthUrl(auth, state) },
          code: "AUTH_GOOGLE_START",
          requestId: req.requestId,
        }),
      );
    } catch (error) {
      next(error);
    }
  };
};

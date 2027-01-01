import type { NextFunction, Request, Response } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../../../config/auth/loadAuthConfig.js";
import { AppError } from "../../../../http/errors/AppError.js";
import { setAccessCookie } from "../../cookies/setAccessCookie.js";
import { exchangeGoogleCode } from "../../google/oauth/exchangeGoogleCode.js";
import {
  clearGoogleOAuthNonceCookie,
  googleOAuthNonceCookieName,
  verifyGoogleOAuthState,
} from "../../google/oauth/googleOAuthState.js";
import { googleAuth } from "../../service/google/googleAuth.js";
import { signAccessToken } from "../../token/signAccessToken.js";

const PROVIDER_ERROR_PATTERN = /[^a-zA-Z0-9_-]/g;
const MAX_PROVIDER_ERROR_LENGTH = 80;

const sanitizeProviderError = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const cleaned = value
    .replace(PROVIDER_ERROR_PATTERN, "")
    .slice(0, MAX_PROVIDER_ERROR_LENGTH);
  return cleaned || undefined;
};

const loginErrorUrl = (
  appUrl: string,
  errorCode: string,
  providerError?: string,
): string => {
  const params = new URLSearchParams({ error: errorCode });
  if (providerError) params.set("google_error", providerError);
  return `${appUrl}/login?${params.toString()}`;
};

const mapAuthErrorCode = (code: string): string => {
  if (code === "GOOGLE_EMAIL_NOT_VERIFIED") return "google_email_unverified";
  if (code === "GOOGLE_AUTH_UNAVAILABLE") return "google_sign_in_unavailable";
  return "google_auth_failed";
};

// Google redirects the browser to this route with a one-time code and state.
// The route always answers with a frontend redirect so users never see raw API
// JSON from an OAuth callback, including when Google denies the request.
export const googleCallbackController = (
  pool: pg.Pool,
  auth: AuthConfig,
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    if (!auth.appUrl) {
      next(
        new AppError({
          statusCode: 503,
          code: "GOOGLE_SIGN_IN_UNAVAILABLE",
          message: "Google sign-in is unavailable right now.",
          errors: { google: ["Please try again in a moment."] },
        }),
      );
      return;
    }

    const appUrl = auth.appUrl;
    const redirectToLoginError = (errorCode: string, providerError?: string) => {
      res.redirect(302, loginErrorUrl(appUrl, errorCode, providerError));
    };

    const providerError = sanitizeProviderError(req.query.error);
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const cookieNonce =
      typeof req.cookies?.[googleOAuthNonceCookieName] === "string"
        ? (req.cookies[googleOAuthNonceCookieName] as string)
        : undefined;

    clearGoogleOAuthNonceCookie(res, auth);

    if (providerError) {
      redirectToLoginError("google_access_denied", providerError);
      return;
    }

    const stateResult = verifyGoogleOAuthState(auth, state, cookieNonce);
    if (!stateResult) {
      redirectToLoginError("google_sign_in_expired");
      return;
    }

    if (!code) {
      redirectToLoginError("google_access_denied");
      return;
    }

    if (
      !auth.googleClientId ||
      !auth.googleClientSecret ||
      !auth.googleRedirectUri
    ) {
      redirectToLoginError("google_sign_in_unavailable");
      return;
    }

    try {
      const idToken = await exchangeGoogleCode({
        code,
        clientId: auth.googleClientId,
        clientSecret: auth.googleClientSecret,
        redirectUri: auth.googleRedirectUri,
      });
      const user = await googleAuth(pool, {
        idToken,
        googleClientId: auth.googleClientId,
        adminEmails: auth.adminEmails,
      });

      const token = signAccessToken({ sub: user.id, role: user.role }, auth);
      setAccessCookie(res, token, auth);
      res.redirect(302, `${appUrl}${stateResult.next}`);
    } catch (error) {
      if (error instanceof AppError) {
        const googleError = sanitizeProviderError(error.errors?.google?.[0]);
        redirectToLoginError(mapAuthErrorCode(error.code), googleError);
        return;
      }
      redirectToLoginError("google_auth_failed");
    }
  };
};

import type { AuthConfig } from "../../../../config/auth/loadAuthConfig.js";
import { AppError } from "../../../../http/errors/AppError.js";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_SCOPES = "openid email profile";

export const buildGoogleAuthUrl = (auth: AuthConfig, state: string): string => {
  if (!auth.googleClientId || !auth.googleRedirectUri) {
    throw new AppError({
      statusCode: 503,
      code: "GOOGLE_SIGN_IN_UNAVAILABLE",
      message: "Google sign-in is unavailable right now.",
      errors: { google: ["Please try again in a moment."] },
    });
  }

  const params = new URLSearchParams({
    client_id: auth.googleClientId,
    redirect_uri: auth.googleRedirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPES,
    state,
    prompt: "select_account",
    access_type: "online",
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
};

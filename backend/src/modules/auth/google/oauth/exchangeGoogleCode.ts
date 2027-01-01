import { AppError } from "../../../../http/errors/AppError.js";

type GoogleTokenResponse = {
  id_token?: string;
  error?: string;
  error_description?: string;
};

export type ExchangeGoogleCodeInput = {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const UNKNOWN_PROVIDER_ERROR = "token_exchange_failed";

const invalidToken = (providerError?: string): AppError =>
  new AppError({
    statusCode: 401,
    code: "INVALID_GOOGLE_TOKEN",
    message: "Google sign-in could not be completed.",
    errors: { google: [providerError || UNKNOWN_PROVIDER_ERROR] },
  });

// Authorization code exchange happens only on the server so the OAuth client
// secret never reaches the browser. The returned ID token then goes through
// the same Google verification and user linking flow as other Google logins.
export const exchangeGoogleCode = async (
  input: ExchangeGoogleCodeInput,
): Promise<string> => {
  const body = new URLSearchParams({
    code: input.code,
    client_id: input.clientId,
    client_secret: input.clientSecret,
    redirect_uri: input.redirectUri,
    grant_type: "authorization_code",
  });

  let response: Response;
  try {
    response = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
  } catch {
    throw new AppError({
      statusCode: 502,
      code: "GOOGLE_AUTH_UNAVAILABLE",
      message: "Google authentication is temporarily unavailable",
    });
  }

  let payload: GoogleTokenResponse | null = null;
  try {
    payload = (await response.json()) as GoogleTokenResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) throw invalidToken(payload?.error);

  if (!payload?.id_token) throw invalidToken(payload?.error);
  return payload.id_token;
};

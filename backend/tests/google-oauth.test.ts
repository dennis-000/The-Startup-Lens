import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import type pg from "pg";
import { AppError } from "../src/http/errors/AppError.js";
import { errorHandler } from "../src/http/middleware/errorHandler.js";
import type { AuthConfig } from "../src/config/auth/loadAuthConfig.js";
import { googleCallbackController } from "../src/modules/auth/controller/google/googleCallbackController.js";
import { googleStartController } from "../src/modules/auth/controller/google/googleStartController.js";
import { buildGoogleAuthUrl } from "../src/modules/auth/google/oauth/buildGoogleAuthUrl.js";
import { exchangeGoogleCode } from "../src/modules/auth/google/oauth/exchangeGoogleCode.js";
import {
  createGoogleOAuthState,
  sanitizeGoogleNextPath,
  verifyGoogleOAuthState,
} from "../src/modules/auth/google/oauth/googleOAuthState.js";

const CLIENT_ID = "1234567890-example.apps.googleusercontent.com";
const originalFetch = globalThis.fetch;

const auth: AuthConfig = {
  jwtSecret: "test-secret-with-enough-length-for-tests",
  jwtCookieName: "tsl_access",
  jwtExpiresInSeconds: 3600,
  cookieSecure: false,
  cookieSameSite: "lax",
  googleClientId: CLIENT_ID,
  googleClientSecret: "test-google-secret",
  googleRedirectUri: "http://localhost:4000/api/auth/google/callback",
  appUrl: "http://localhost:3000",
  adminEmails: [],
};

type MockResponse = {
  statusCode: number;
  body?: unknown;
  cookieArgs?: unknown[];
  clearCookieArgs?: unknown[];
  redirectArgs?: { statusCode: number; url: string };
  status: (code: number) => MockResponse;
  json: (body: unknown) => MockResponse;
  cookie: (...args: unknown[]) => MockResponse;
  clearCookie: (...args: unknown[]) => MockResponse;
  redirect: (statusCode: number, url: string) => MockResponse;
};

const createResponse = (): MockResponse => {
  const res = {
    statusCode: 200,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(body: unknown) {
      res.body = body;
      return res;
    },
    cookie(...args: unknown[]) {
      res.cookieArgs = args;
      return res;
    },
    clearCookie(...args: unknown[]) {
      res.clearCookieArgs = args;
      return res;
    },
    redirect(statusCode: number, url: string) {
      res.redirectArgs = { statusCode, url };
      return res;
    },
  } as MockResponse;

  return res;
};

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("Google start returns redirect_uri in success envelope with no errors field", () => {
  const res = createResponse();
  let nextError: unknown;
  const req = {
    query: { next: "/dashboard" },
    requestId: "req-google-start",
  } as unknown as Request;
  const next: NextFunction = (error?: unknown) => {
    nextError = error;
  };

  googleStartController(auth)(req, res as unknown as Response, next);

  const body = res.body as Record<string, unknown>;
  assert.equal(nextError, undefined);
  assert.equal(res.statusCode, 200);
  assert.equal(body.status, "success");
  assert.equal(body.code, "AUTH_GOOGLE_START");
  assert.equal("errors" in body, false);
  assert.equal("data" in body, true);

  const data = body.data as Record<string, unknown>;
  const redirectUri = new URL(String(data.redirect_uri));
  assert.equal(redirectUri.hostname, "accounts.google.com");
  assert.equal(redirectUri.searchParams.get("client_id"), CLIENT_ID);
  assert.equal(
    redirectUri.searchParams.get("redirect_uri"),
    auth.googleRedirectUri ?? "",
  );
  assert.equal(redirectUri.searchParams.get("response_type"), "code");
  assert.equal(redirectUri.searchParams.get("prompt"), "select_account");
  assert.ok(res.cookieArgs);
});

test("Google start hides configuration details in error envelope", () => {
  const res = createResponse();
  let nextError: unknown;
  const req = {
    query: {},
    requestId: "req-google-start-error",
  } as unknown as Request;
  const next: NextFunction = (error?: unknown) => {
    nextError = error;
  };

  googleStartController({ ...auth, googleClientSecret: undefined })(
    req,
    res as unknown as Response,
    next,
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body, undefined);
  assert.equal(res.cookieArgs, undefined);
  assert.ok(nextError instanceof AppError);

  const errorRes = createResponse();
  errorHandler(nextError, req, errorRes as unknown as Response, () => undefined);
  const body = errorRes.body as Record<string, unknown>;
  assert.equal(errorRes.statusCode, 503);
  assert.equal(body.status, "error");
  assert.equal(body.code, "GOOGLE_SIGN_IN_UNAVAILABLE");
  assert.equal(body.message, "Google sign-in is unavailable right now.");
  assert.equal("data" in body, false);
  assert.deepEqual(body.errors, {
    google: ["Please try again in a moment."],
  });
});

test("Google OAuth state is bound to nonce cookie and sanitizes next path", () => {
  const { state, nonce } = createGoogleOAuthState(auth, "/onboarding");

  assert.deepEqual(verifyGoogleOAuthState(auth, state, nonce), {
    next: "/onboarding",
  });
  assert.equal(verifyGoogleOAuthState(auth, state, "wrong-nonce"), null);
  assert.equal(verifyGoogleOAuthState(auth, state, undefined), null);
  assert.equal(sanitizeGoogleNextPath("https://evil.example"), "/dashboard");
  assert.equal(sanitizeGoogleNextPath("//evil.example"), "/dashboard");
  assert.equal(sanitizeGoogleNextPath("dash"), "/dashboard");
});

test("Google auth URL includes required OAuth parameters", () => {
  const url = new URL(buildGoogleAuthUrl(auth, "state-token"));

  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.pathname, "/o/oauth2/v2/auth");
  assert.equal(url.searchParams.get("client_id"), CLIENT_ID);
  assert.equal(url.searchParams.get("redirect_uri"), auth.googleRedirectUri ?? "");
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("scope"), "openid email profile");
  assert.equal(url.searchParams.get("state"), "state-token");
  assert.equal(url.searchParams.get("prompt"), "select_account");
});

test("Google code exchange posts credentials server-side and returns id_token", async () => {
  let requestedUrl = "";
  let requestedInit: RequestInit | undefined;
  globalThis.fetch = async (input, init) => {
    requestedUrl = String(input);
    requestedInit = init;
    return new Response(JSON.stringify({ id_token: "id-token-value" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const idToken = await exchangeGoogleCode({
    code: "auth-code",
    clientId: CLIENT_ID,
    clientSecret: "secret",
    redirectUri: auth.googleRedirectUri ?? "",
  });

  assert.equal(idToken, "id-token-value");
  assert.equal(requestedUrl, "https://oauth2.googleapis.com/token");
  assert.equal(requestedInit?.method, "POST");
  const body = new URLSearchParams(String(requestedInit?.body));
  assert.equal(body.get("code"), "auth-code");
  assert.equal(body.get("client_id"), CLIENT_ID);
  assert.equal(body.get("client_secret"), "secret");
  assert.equal(body.get("redirect_uri"), auth.googleRedirectUri ?? "");
  assert.equal(body.get("grant_type"), "authorization_code");
});

test("Google code exchange exposes safe provider error detail on failure", async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: "invalid_grant" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });

  await assert.rejects(
    exchangeGoogleCode({
      code: "bad-code",
      clientId: CLIENT_ID,
      clientSecret: "secret",
      redirectUri: auth.googleRedirectUri ?? "",
    }),
    (error: unknown) =>
      error instanceof AppError &&
      error.code === "INVALID_GOOGLE_TOKEN" &&
      error.errors?.google?.[0] === "invalid_grant",
  );
});

test("Google callback redirects expired state to login error query", async () => {
  const res = createResponse();
  const req = {
    query: { state: "invalid-state" },
    cookies: {},
  } as unknown as Request;

  await googleCallbackController({} as pg.Pool, auth)(
    req,
    res as unknown as Response,
    () => undefined,
  );

  assert.equal(res.redirectArgs?.statusCode, 302);
  assert.equal(
    res.redirectArgs?.url,
    "http://localhost:3000/login?error=google_sign_in_expired",
  );
  assert.ok(res.clearCookieArgs);
});

test("Google callback forwards provider denial code to frontend", async () => {
  const res = createResponse();
  const req = {
    query: { error: "access_denied" },
    cookies: {},
  } as unknown as Request;

  await googleCallbackController({} as pg.Pool, auth)(
    req,
    res as unknown as Response,
    () => undefined,
  );

  assert.equal(
    res.redirectArgs?.url,
    "http://localhost:3000/login?error=google_access_denied&google_error=access_denied",
  );
});

test("Google callback redirects failure without exposing token details", async () => {
  const { state, nonce } = createGoogleOAuthState(auth, "/dashboard");
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: "invalid_grant" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  const res = createResponse();
  const req = {
    query: { state, code: "bad-code" },
    cookies: { tsl_google_oauth_nonce: nonce },
  } as unknown as Request;

  await googleCallbackController({} as pg.Pool, auth)(
    req,
    res as unknown as Response,
    () => undefined,
  );

  assert.equal(
    res.redirectArgs?.url,
    "http://localhost:3000/login?error=google_auth_failed&google_error=invalid_grant",
  );
});

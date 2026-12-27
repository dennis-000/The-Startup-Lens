import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import { AppError } from "../../http/errors/AppError.js";
import {
  isMailConfigured,
  mailProvider,
  OFFICIAL_EMAIL,
  type MailProvider,
  type NewsletterConfig,
} from "./config.js";

export type OutgoingMail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  // Per-recipient unsubscribe link; also used for List-Unsubscribe headers.
  unsubscribeUrl?: string;
  // One-click (RFC 8058) endpoint when an API URL is configured.
  listUnsubscribeUrl?: string;
};

export type MailSendResult = { sent: true; messageId?: string };

export type Mailer = {
  configured: boolean;
  provider: MailProvider;
  from: string;
  fromEmail: string;
  replyTo: string;
  appUrl: string;
  sendMail: (mail: OutgoingMail) => Promise<MailSendResult>;
};

type TransportLike = {
  sendMail: (options: Record<string, unknown>) => Promise<{ messageId?: string }>;
};

export type MailerOptions = {
  transportFactory?: (config: NewsletterConfig) => TransportLike;
  fetchImpl?: typeof fetch;
  now?: () => number;
};

const REQUEST_TIMEOUT_MS = 15_000;
const TOKEN_EXPIRY_SKEW_MS = 60_000;

const defaultTransportFactory = (config: NewsletterConfig): TransportLike =>
  nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: { user: config.smtpUser, pass: config.smtpPass },
    // Never let a blocked SMTP port hang a subscribe/campaign request.
    connectionTimeout: REQUEST_TIMEOUT_MS,
    greetingTimeout: REQUEST_TIMEOUT_MS,
    socketTimeout: REQUEST_TIMEOUT_MS,
  }) as TransportLike;

const listUnsubscribeHeaders = (
  mail: OutgoingMail,
): Record<string, string> => {
  const listUnsubscribe = mail.listUnsubscribeUrl ?? mail.unsubscribeUrl;
  const headers: Record<string, string> = {};
  if (listUnsubscribe) {
    headers["List-Unsubscribe"] =
      `<${listUnsubscribe}>, <mailto:${OFFICIAL_EMAIL}?subject=unsubscribe>`;
    if (mail.listUnsubscribeUrl) {
      headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
    }
  }
  return headers;
};

const stripHeaderInjection = (value: string): string =>
  value.replace(/[\r\n]+/g, " ").trim();

const encodeHeader = (value: string): string => {
  const cleanValue = stripHeaderInjection(value);
  return /^[\x20-\x7e]*$/.test(cleanValue)
    ? cleanValue
    : `=?UTF-8?B?${Buffer.from(cleanValue, "utf8").toString("base64")}?=`;
};

const encodeAddress = (value: string): string => {
  const cleanValue = stripHeaderInjection(value);
  const match = cleanValue.match(/^(.*)<([^<>]+)>$/);
  if (!match) return cleanValue;
  const name = match[1].trim().replace(/^"|"$/g, "");
  const email = match[2].trim();
  return name ? `${encodeHeader(name)} <${email}>` : email;
};

const base64Body = (value: string): string =>
  Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/.{1,76}/g, "$&\r\n")
    .trimEnd();

export const buildMimeMessage = (
  config: NewsletterConfig,
  mail: OutgoingMail,
): string => {
  const boundary = `tsl-${randomUUID()}`;
  const headers: Record<string, string> = {
    From: encodeAddress(config.from),
    To: encodeAddress(mail.to),
    "Reply-To": encodeAddress(config.replyTo),
    Subject: encodeHeader(mail.subject),
    "MIME-Version": "1.0",
    "Content-Type": `multipart/alternative; boundary="${boundary}"`,
    ...listUnsubscribeHeaders(mail),
  };
  const headerLines = Object.entries(headers).map(
    ([name, value]) => `${name}: ${stripHeaderInjection(value)}`,
  );

  return [
    ...headerLines,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    base64Body(mail.text),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    base64Body(mail.html),
    `--${boundary}--`,
    "",
  ].join("\r\n");
};

const redactSecrets = (value: string, config: NewsletterConfig): string => {
  let result = value;
  for (const secret of [
    config.gmailClientSecret,
    config.gmailRefreshToken,
    config.smtpPass,
  ]) {
    if (secret) result = result.split(secret).join("[redacted]");
  }
  return result.replace(/\s+/g, " ").trim().slice(0, 300);
};

const googleErrorMessage = async (
  response: Response,
  config: NewsletterConfig,
  action: string,
): Promise<string> => {
  let detail = "";
  try {
    const body = (await response.json()) as {
      error?: string | { code?: number; message?: string; status?: string };
      error_description?: string;
    };
    if (typeof body.error === "string") {
      detail = [body.error, body.error_description].filter(Boolean).join(": ");
    } else if (body.error) {
      detail = [body.error.status, body.error.message].filter(Boolean).join(": ");
    }
  } catch {
    // A non-JSON error body is intentionally not echoed back.
  }
  const suffix = detail ? ` (${redactSecrets(detail, config)})` : "";
  return `Gmail API ${action} failed with HTTP ${response.status}${suffix}`;
};

const fetchWithTimeout = async (
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  config: NewsletterConfig,
  action: string,
): Promise<Response> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new AppError({
        statusCode: 504,
        code: "GMAIL_API_TIMEOUT",
        message: `Gmail API ${action} timed out after 15 seconds`,
      });
    }
    throw new AppError({
      statusCode: 502,
      code: "GMAIL_API_REQUEST_FAILED",
      message: redactSecrets(
        `Gmail API ${action} request failed: ${
          error instanceof Error ? error.message : "network error"
        }`,
        config,
      ),
    });
  } finally {
    clearTimeout(timeout);
  }
};

// Builds the newsletter mailer. Gmail API over HTTPS is preferred; SMTP is
// a fallback only when no Gmail credentials are present. When neither is
// completely configured, sendMail throws instead of pretending delivery.
export const createMailer = (
  config: NewsletterConfig,
  optionsOrTransportFactory:
    | MailerOptions
    | ((config: NewsletterConfig) => TransportLike) = {},
): Mailer => {
  const options: MailerOptions =
    typeof optionsOrTransportFactory === "function"
      ? { transportFactory: optionsOrTransportFactory }
      : optionsOrTransportFactory;
  const transportFactory = options.transportFactory ?? defaultTransportFactory;
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const provider = mailProvider(config);
  const configured = isMailConfigured(config);

  let transport: TransportLike | null = null;
  let accessToken: string | null = null;
  let accessTokenExpiresAt = 0;
  let tokenRequest: Promise<string> | null = null;

  const getAccessToken = async (): Promise<string> => {
    if (accessToken && accessTokenExpiresAt - TOKEN_EXPIRY_SKEW_MS > now()) {
      return accessToken;
    }
    tokenRequest ??= (async () => {
      const response = await fetchWithTimeout(
        fetchImpl,
        "https://oauth2.googleapis.com/token",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: config.gmailClientId as string,
            client_secret: config.gmailClientSecret as string,
            refresh_token: config.gmailRefreshToken as string,
            grant_type: "refresh_token",
          }),
        },
        config,
        "token refresh",
      );
      if (!response.ok) {
        throw new AppError({
          statusCode: 502,
          code: "GMAIL_API_TOKEN_FAILED",
          message: await googleErrorMessage(response, config, "token refresh"),
        });
      }
      const body = (await response.json()) as {
        access_token?: string;
        expires_in?: number;
      };
      if (!body.access_token) {
        throw new AppError({
          statusCode: 502,
          code: "GMAIL_API_TOKEN_FAILED",
          message: "Gmail API token refresh returned no access token",
        });
      }
      accessToken = body.access_token;
      accessTokenExpiresAt =
        now() + Math.max(60, body.expires_in ?? 3600) * 1000;
      return accessToken;
    })();

    try {
      return await tokenRequest;
    } finally {
      tokenRequest = null;
    }
  };

  const sendWithGmailApi = async (
    mail: OutgoingMail,
  ): Promise<MailSendResult> => {
    const token = await getAccessToken();
    const raw = Buffer.from(buildMimeMessage(config, mail), "utf8").toString(
      "base64url",
    );
    const response = await fetchWithTimeout(
      fetchImpl,
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw }),
      },
      config,
      "send",
    );
    if (!response.ok) {
      // A revoked/expired cached token should not poison later attempts.
      if (response.status === 401) {
        accessToken = null;
        accessTokenExpiresAt = 0;
      }
      throw new AppError({
        statusCode: 502,
        code: "GMAIL_API_SEND_FAILED",
        message: await googleErrorMessage(response, config, "send"),
      });
    }
    const body = (await response.json().catch(() => ({}))) as { id?: string };
    return { sent: true, messageId: body.id };
  };

  const sendWithSmtp = async (mail: OutgoingMail): Promise<MailSendResult> => {
    transport ??= transportFactory(config);
    const result = await transport.sendMail({
      from: config.from,
      replyTo: config.replyTo,
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      headers: listUnsubscribeHeaders(mail),
    });
    return { sent: true, messageId: result.messageId };
  };

  return {
    configured,
    provider,
    from: config.from,
    fromEmail: config.fromEmail,
    replyTo: config.replyTo,
    appUrl: config.appUrl,
    sendMail: async (mail) => {
      if (!configured) {
        throw new AppError({
          statusCode: 503,
          code: "EMAIL_NOT_CONFIGURED",
          message:
            provider === "gmail-api"
              ? "Email sending is not configured yet (GMAIL_CLIENT_ID/GMAIL_CLIENT_SECRET/GMAIL_REFRESH_TOKEN)"
              : "Email sending is not configured yet (Gmail API or SMTP_HOST/SMTP_USER/SMTP_PASS)",
        });
      }
      return provider === "gmail-api"
        ? sendWithGmailApi(mail)
        : sendWithSmtp(mail);
    },
  };
};

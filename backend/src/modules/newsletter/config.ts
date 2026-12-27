// Newsletter / mail configuration, read from the environment in one place.
//
// The official Startup Lens inbox is the default sender and reply-to.
// Gmail API (HTTPS) is preferred because Render free web services block
// outbound SMTP ports 465/587. SMTP remains a fallback only when no Gmail
// API credentials are present. Credentials are never defaulted: without a
// complete provider configuration the mailer reports `configured: false`
// and nothing is ever reported as sent.
export const OFFICIAL_EMAIL = "thestartuplens1@gmail.com";
export const DEFAULT_APP_URL = "https://the-startup-lens-bice.vercel.app";

export type MailProvider = "gmail-api" | "smtp" | "none";

export type NewsletterConfig = {
  appUrl: string;
  // Public API base (e.g. https://the-startup-lens-api.onrender.com). Only
  // used for the one-click List-Unsubscribe endpoint; optional.
  apiUrl?: string;
  gmailClientId?: string;
  gmailClientSecret?: string;
  gmailRefreshToken?: string;
  gmailSenderEmail: string;
  gmailFromName: string;
  smtpHost?: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser?: string;
  smtpPass?: string;
  from: string;
  fromEmail: string;
  replyTo: string;
  cronSecret?: string;
};

const clean = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

const extractEmail = (value: string): string => {
  const match = value.match(/<([^<>]+)>/);
  return (match?.[1] ?? value).trim();
};

export const loadNewsletterConfig = (
  env: NodeJS.ProcessEnv = process.env,
): NewsletterConfig => {
  const portValue = Number(env.SMTP_PORT ?? 587);
  const smtpPort =
    Number.isInteger(portValue) && portValue > 0 && portValue <= 65535
      ? portValue
      : 587;

  const gmailClientId = clean(env.GMAIL_CLIENT_ID);
  const gmailClientSecret = clean(env.GMAIL_CLIENT_SECRET);
  const gmailRefreshToken = clean(env.GMAIL_REFRESH_TOKEN);
  const gmailSenderEmail = clean(env.GMAIL_SENDER_EMAIL) ?? OFFICIAL_EMAIL;
  const gmailFromName = clean(env.GMAIL_FROM_NAME) ?? "The Startup Lens";
  const hasGmailCredentials = Boolean(
    gmailClientId || gmailClientSecret || gmailRefreshToken,
  );

  // Gmail credentials take precedence for the visible sender. SMTP_FROM is
  // only used by the SMTP fallback.
  const fromAddress = hasGmailCredentials
    ? gmailSenderEmail
    : clean(env.SMTP_FROM) ?? OFFICIAL_EMAIL;

  return {
    appUrl: stripTrailingSlash(clean(env.APP_URL) ?? DEFAULT_APP_URL),
    apiUrl: clean(env.API_URL)
      ? stripTrailingSlash(clean(env.API_URL) as string)
      : undefined,
    gmailClientId,
    gmailClientSecret,
    gmailRefreshToken,
    gmailSenderEmail,
    gmailFromName,
    smtpHost: clean(env.SMTP_HOST),
    smtpPort,
    // Port 465 is implicit TLS; 587 uses STARTTLS. SMTP_SECURE overrides.
    smtpSecure:
      env.SMTP_SECURE !== undefined
        ? env.SMTP_SECURE === "true"
        : smtpPort === 465,
    smtpUser: clean(env.SMTP_USER),
    smtpPass: clean(env.SMTP_PASS),
    // A bare address gets the display name; "Name <addr>" passes through.
    from: hasGmailCredentials
      ? `${gmailFromName} <${gmailSenderEmail}>`
      : fromAddress.includes("<")
        ? fromAddress
        : `The Startup Lens <${fromAddress}>`,
    fromEmail: extractEmail(fromAddress),
    replyTo: clean(env.SMTP_REPLY_TO) ?? OFFICIAL_EMAIL,
    cronSecret: clean(env.NEWSLETTER_CRON_SECRET),
  };
};

export const hasGmailApiSettings = (config: NewsletterConfig): boolean =>
  Boolean(
    config.gmailClientId ||
      config.gmailClientSecret ||
      config.gmailRefreshToken,
  );

export const isGmailApiConfigured = (config: NewsletterConfig): boolean =>
  Boolean(
    config.gmailClientId &&
      config.gmailClientSecret &&
      config.gmailRefreshToken &&
      config.gmailSenderEmail,
  );

export const isSmtpConfigured = (config: NewsletterConfig): boolean =>
  Boolean(config.smtpHost && config.smtpUser && config.smtpPass);

export const mailProvider = (config: NewsletterConfig): MailProvider => {
  if (hasGmailApiSettings(config)) return "gmail-api";
  if (isSmtpConfigured(config)) return "smtp";
  return "none";
};

export const isMailConfigured = (config: NewsletterConfig): boolean => {
  const provider = mailProvider(config);
  return provider === "gmail-api"
    ? isGmailApiConfigured(config)
    : provider === "smtp";
};

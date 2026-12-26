// Newsletter / mail configuration, read from the environment in one place.
//
// The official Startup Lens inbox is the default sender and reply-to. SMTP
// credentials are never defaulted: without SMTP_HOST/USER/PASS the mailer
// reports `configured: false` and nothing is ever reported as sent.
export const OFFICIAL_EMAIL = "thestartuplens1@gmail.com";
export const DEFAULT_APP_URL = "https://the-startup-lens-bice.vercel.app";

export type NewsletterConfig = {
  appUrl: string;
  // Public API base (e.g. https://the-startup-lens-api.onrender.com). Only
  // used for the one-click List-Unsubscribe endpoint; optional.
  apiUrl?: string;
  smtpHost?: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser?: string;
  smtpPass?: string;
  from: string;
  replyTo: string;
  cronSecret?: string;
};

const clean = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

export const loadNewsletterConfig = (
  env: NodeJS.ProcessEnv = process.env,
): NewsletterConfig => {
  const portValue = Number(env.SMTP_PORT ?? 587);
  const smtpPort =
    Number.isInteger(portValue) && portValue > 0 && portValue <= 65535
      ? portValue
      : 587;
  const fromAddress = clean(env.SMTP_FROM) ?? OFFICIAL_EMAIL;
  return {
    appUrl: stripTrailingSlash(clean(env.APP_URL) ?? DEFAULT_APP_URL),
    apiUrl: clean(env.API_URL)
      ? stripTrailingSlash(clean(env.API_URL) as string)
      : undefined,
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
    from: fromAddress.includes("<")
      ? fromAddress
      : `The Startup Lens <${fromAddress}>`,
    replyTo: clean(env.SMTP_REPLY_TO) ?? OFFICIAL_EMAIL,
    cronSecret: clean(env.NEWSLETTER_CRON_SECRET),
  };
};

export const isSmtpConfigured = (config: NewsletterConfig): boolean =>
  Boolean(config.smtpHost && config.smtpUser && config.smtpPass);

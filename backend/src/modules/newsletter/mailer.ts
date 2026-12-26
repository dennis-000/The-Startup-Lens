import nodemailer from "nodemailer";
import { AppError } from "../../http/errors/AppError.js";
import {
  isSmtpConfigured,
  OFFICIAL_EMAIL,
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
  from: string;
  replyTo: string;
  appUrl: string;
  sendMail: (mail: OutgoingMail) => Promise<MailSendResult>;
};

type TransportLike = {
  sendMail: (options: Record<string, unknown>) => Promise<{ messageId?: string }>;
};

// Builds the SMTP mailer. When SMTP is not configured the mailer still
// exists (so status endpoints can report honestly) but sendMail throws
// instead of pretending anything was delivered.
export const createMailer = (
  config: NewsletterConfig,
  transportFactory: (config: NewsletterConfig) => TransportLike = (cfg) =>
    nodemailer.createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpSecure,
      auth: { user: cfg.smtpUser, pass: cfg.smtpPass },
    }) as TransportLike,
): Mailer => {
  const configured = isSmtpConfigured(config);
  let transport: TransportLike | null = null;

  return {
    configured,
    from: config.from,
    replyTo: config.replyTo,
    appUrl: config.appUrl,
    sendMail: async (mail) => {
      if (!configured) {
        throw new AppError({
          statusCode: 503,
          code: "SMTP_NOT_CONFIGURED",
          message:
            "Email sending is not configured yet (SMTP_HOST/SMTP_USER/SMTP_PASS)",
        });
      }
      transport ??= transportFactory(config);
      const listUnsubscribe = mail.listUnsubscribeUrl ?? mail.unsubscribeUrl;
      const headers: Record<string, string> = {};
      if (listUnsubscribe) {
        headers["List-Unsubscribe"] =
          `<${listUnsubscribe}>, <mailto:${OFFICIAL_EMAIL}?subject=unsubscribe>`;
        if (mail.listUnsubscribeUrl) {
          headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
        }
      }
      const result = await transport.sendMail({
        from: config.from,
        replyTo: config.replyTo,
        to: mail.to,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        headers,
      });
      return { sent: true, messageId: result.messageId };
    },
  };
};

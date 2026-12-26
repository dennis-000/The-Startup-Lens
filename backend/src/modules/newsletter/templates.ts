import { OFFICIAL_EMAIL } from "./config.js";

// Email templates: every message ships HTML + plain text, an unsubscribe
// footer, and the official inbox. Campaign body HTML is admin-authored
// (trusted); everything interpolated from subscriber/content data is escaped.

export type RenderedEmail = { subject: string; html: string; text: string };

export const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? "";

const greeting = (name: string): string =>
  firstName(name) ? `Hi ${firstName(name)},` : "Hi there,";

type ShellInput = {
  appUrl: string;
  preheader?: string;
  heading: string;
  bodyHtml: string;
  bodyText: string;
  unsubscribeUrl?: string;
};

const shell = (input: ShellInput): { html: string; text: string } => {
  const unsubscribeHtml = input.unsubscribeUrl
    ? `<p style="margin:8px 0 0;font-size:13px;color:#5b6b82;">No longer want these emails? <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#2563eb;">Unsubscribe</a>.</p>`
    : "";
  const unsubscribeText = input.unsubscribeUrl
    ? `\nUnsubscribe: ${input.unsubscribeUrl}\n`
    : "";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:Arial,Helvetica,sans-serif;color:#0f1f38;">
${input.preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(input.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">
<tr><td style="background:#0b1e3a;padding:20px 28px;">
<a href="${escapeHtml(input.appUrl)}" style="color:#ffffff;font-size:18px;font-weight:bold;text-decoration:none;">The Startup Lens</a>
<div style="color:#bcd2f5;font-size:13px;margin-top:4px;">Founder stories and startup lessons from Africa's builders.</div>
</td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0f1f38;">${escapeHtml(input.heading)}</h1>
${input.bodyHtml}
</td></tr>
<tr><td style="padding:20px 28px;border-top:1px solid #e2e8f0;">
<p style="margin:0;font-size:13px;color:#5b6b82;">The Startup Lens &middot; <a href="mailto:${OFFICIAL_EMAIL}" style="color:#2563eb;">${OFFICIAL_EMAIL}</a> &middot; <a href="${escapeHtml(input.appUrl)}" style="color:#2563eb;">${escapeHtml(input.appUrl.replace(/^https?:\/\//, ""))}</a></p>
${unsubscribeHtml}
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  const text = `${input.heading}\n\n${input.bodyText}\n\n--\nThe Startup Lens\n${OFFICIAL_EMAIL}\n${input.appUrl}${unsubscribeText}`;
  return { html, text };
};

const button = (label: string, url: string): string =>
  `<p style="margin:20px 0;"><a href="${escapeHtml(url)}" style="display:inline-block;background:#2563eb;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold;">${escapeHtml(label)}</a></p>`;

export const confirmationEmail = (input: {
  appUrl: string;
  name: string;
  confirmUrl: string;
  unsubscribeUrl: string;
}): RenderedEmail => {
  const bodyHtml = `<p style="margin:0 0 12px;line-height:1.6;">${escapeHtml(greeting(input.name))}</p>
<p style="margin:0;line-height:1.6;">Thanks for subscribing to The Startup Lens newsletter. Please confirm your subscription so we know this inbox really belongs to you — you will only start receiving founder stories, startup lessons and event picks after you confirm.</p>
${button("Confirm my subscription", input.confirmUrl)}
<p style="margin:0;font-size:13px;color:#5b6b82;line-height:1.6;">Or paste this link into your browser:<br><a href="${escapeHtml(input.confirmUrl)}" style="color:#2563eb;word-break:break-all;">${escapeHtml(input.confirmUrl)}</a></p>
<p style="margin:16px 0 0;font-size:13px;color:#5b6b82;line-height:1.6;">If you did not sign up, ignore this email and you will not be subscribed.</p>`;
  const bodyText = `${greeting(input.name)}\n\nThanks for subscribing to The Startup Lens newsletter. Please confirm your subscription so we know this inbox really belongs to you — you will only start receiving founder stories, startup lessons and event picks after you confirm.\n\nConfirm my subscription:\n${input.confirmUrl}\n\nIf you did not sign up, ignore this email and you will not be subscribed.`;
  return {
    subject: "Confirm your subscription to The Startup Lens",
    ...shell({
      appUrl: input.appUrl,
      preheader: "One click to confirm your Startup Lens subscription.",
      heading: "Confirm your subscription",
      bodyHtml,
      bodyText,
      unsubscribeUrl: input.unsubscribeUrl,
    }),
  };
};

export const welcomeEmail = (input: {
  appUrl: string;
  name: string;
  unsubscribeUrl: string;
}): RenderedEmail => {
  const bodyHtml = `<p style="margin:0 0 12px;line-height:1.6;">${escapeHtml(greeting(input.name))}</p>
<p style="margin:0;line-height:1.6;">You are in. Welcome to The Startup Lens newsletter — founder stories, startup lessons and the events worth showing up to, from Ghana and across Africa's tech ecosystem.</p>
<p style="margin:12px 0 0;line-height:1.6;">While you wait for the next issue, catch up on the latest stories and founder drops:</p>
${button("Read the latest stories", `${input.appUrl}/stories`)}
<p style="margin:0;line-height:1.6;">Have a founder we should feature, or a story to tell? Just reply to this email — it reaches us at ${OFFICIAL_EMAIL}.</p>`;
  const bodyText = `${greeting(input.name)}\n\nYou are in. Welcome to The Startup Lens newsletter — founder stories, startup lessons and the events worth showing up to, from Ghana and across Africa's tech ecosystem.\n\nCatch up on the latest stories: ${input.appUrl}/stories\n\nHave a founder we should feature, or a story to tell? Just reply to this email — it reaches us at ${OFFICIAL_EMAIL}.`;
  return {
    subject: "Welcome to The Startup Lens",
    ...shell({
      appUrl: input.appUrl,
      preheader: "You are subscribed. Here is what to expect.",
      heading: "Welcome to The Startup Lens",
      bodyHtml,
      bodyText,
      unsubscribeUrl: input.unsubscribeUrl,
    }),
  };
};

// Plain-text campaign body -> simple paragraphs; HTML body -> stripped text
// fallback when the admin did not write a text version.
export const textToHtml = (text: string): string =>
  text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 14px;line-height:1.65;">${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`,
    )
    .join("\n");

export const htmlToText = (html: string): string =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n\n")
    .replace(/<a[^>]+href="([^"]+)"[^>]*>(.*?)<\/a>/gi, "$2 ($1)")
    .replace(/<[^>]+>/g, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const campaignEmail = (input: {
  appUrl: string;
  name: string;
  subject: string;
  preheader?: string;
  bodyHtml: string;
  bodyText: string;
  unsubscribeUrl: string;
}): RenderedEmail => {
  const innerHtml = input.bodyHtml.trim()
    ? input.bodyHtml
    : textToHtml(input.bodyText);
  const innerText = input.bodyText.trim()
    ? input.bodyText.trim()
    : htmlToText(input.bodyHtml);
  const bodyHtml = `<p style="margin:0 0 14px;line-height:1.65;">${escapeHtml(greeting(input.name))}</p>\n${innerHtml}`;
  const bodyText = `${greeting(input.name)}\n\n${innerText}`;
  return {
    subject: input.subject,
    ...shell({
      appUrl: input.appUrl,
      preheader: input.preheader,
      heading: input.subject,
      bodyHtml,
      bodyText,
      unsubscribeUrl: input.unsubscribeUrl,
    }),
  };
};

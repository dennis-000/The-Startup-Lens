# Newsletter and weekly digest automation

The Startup Lens newsletter is double opt-in, sends from the official inbox
**thestartuplens1@gmail.com**, and can mail a weekly digest of new content
automatically. Nothing is ever reported as "sent" unless it was actually
accepted by the configured email provider: if email is not configured,
signups are recorded as `pending`, campaigns queue their deliveries, and
the API/admin report `configured: false` with provider `none`.

## How it works

1. A visitor submits `POST /api/newsletter` with
   `{ email, name?, source, consent: true, website: "" }`
   (`website` is a honeypot field that real visitors never fill).
2. The subscriber is stored as `pending` and emailed a confirmation link
   (`$APP_URL/newsletter/confirm?token=...`). Only the SHA-256 hash of the
   token is stored.
3. Confirming (`POST /api/newsletter/confirm` with `{ token }`) makes them
   `active` and sends a welcome email.
4. Every campaign/digest email carries a per-recipient unsubscribe link
   (`$APP_URL/newsletter/unsubscribe?token=...`), an unsubscribe footer and
   `List-Unsubscribe` headers. Unsubscribing is idempotent; resubscribing
   goes through double opt-in again. Already-active duplicates are a no-op.
5. Admins manage everything under `/api/admin/newsletter/*` (admin role
   required): status, subscriber search/CSV export/delete, campaign
   create/edit/preview/test/queue/send in batches, delivery history, and
   manual weekly-digest generation (draft by default; `send: true` to send).
6. The weekly digest only includes stories, founder drops, startups and
   events created **since the previous digest** (first run: last 7 days).
   If there is no new content, nothing is created or sent, and a later run
   in the same week can still pick up newly published content. Each ISO
   week has a unique `digest_key` (e.g. `weekly-digest:2026-W52`), so a
   retried cron run never sends the same week's digest twice.

Founder drops can link to their story/startup pages via `storySlug` /
`startupSlug` (admin: `story_slug` / `startup_slug`, camelCase also
accepted) plus `sourceUrl`; digest drop links prefer the story page.

## One-time setup: Gmail API (preferred)

Production sending uses the **Gmail API over HTTPS** as
`thestartuplens1@gmail.com`. This is deliberate: Render free web services
block outbound SMTP ports 25, 465 and 587, so Gmail SMTP/App Password
sending times out there even with correct credentials. HTTPS on port 443
is not blocked.

SMTP is still supported as a fallback for local development or a paid /
non-Render host, but only when no `GMAIL_CLIENT_ID`,
`GMAIL_CLIENT_SECRET` or `GMAIL_REFRESH_TOKEN` is set. Partial Gmail API
settings report provider `gmail-api` and `configured: false`; they do not
silently fall back to SMTP.

1. In Google Cloud Console, open The Startup Lens project and enable the
   **Gmail API** (APIs & Services → Library → Gmail API → Enable).
2. Configure the OAuth consent screen for the app. Request only the
   `https://www.googleapis.com/auth/gmail.send` scope — the backend must
   never ask for mailbox read/modify access.
3. Create a separate **Web application** OAuth client for newsletter
   sending (do not reuse the public frontend sign-in client secret flow).
   Add `https://developers.google.com/oauthplayground` as an authorized
   redirect URI if you will mint the refresh token with OAuth Playground.
4. Open OAuth Playground, enable **Use your own OAuth credentials**, enter
   that client's ID/secret, authorize only `gmail.send`, and sign in /
   consent as **thestartuplens1@gmail.com**. Exchange the authorization
   code and copy the refresh token directly into Render. Never commit it,
   paste it in chat, or store it in a document.
5. Put the client ID, client secret and refresh token in Render using the
   env names below. Keep the OAuth app published/in production; an
   external app left in Testing can expire refresh tokens after 7 days.

Gmail sending limits still apply (about 500 recipients/day for a normal
Gmail account). Campaign sends go in batches (`batchSize`, default 50,
max 100 per request); call send again to process the next batch, and
failed deliveries are retried on the next send. Gmail API requests time
out after 15 seconds so a subscribe request cannot hang indefinitely.

After the custom domain launches, the planned upgrade is Brevo (or a
similar transactional provider) authenticated on that domain with SPF,
DKIM and DMARC, keeping replies routed to the official Gmail inbox. Do
that as a deliberate provider migration; do not point Brevo at a Gmail
sender and expect the Gmail From address to be preserved.

## Environment variables (Render web service)

Set on `the-startup-lens-api` (the Blueprint in `render.yaml` declares
them; `sync: false` values are pasted in the Render dashboard):

```env
APP_URL=https://the-startup-lens-bice.vercel.app
API_URL=https://the-startup-lens-api.onrender.com
GMAIL_CLIENT_ID=<OAuth web client ID>
GMAIL_CLIENT_SECRET=<OAuth web client secret>
GMAIL_REFRESH_TOKEN=<refresh token for thestartuplens1@gmail.com>
GMAIL_SENDER_EMAIL=thestartuplens1@gmail.com
GMAIL_FROM_NAME=The Startup Lens
SMTP_REPLY_TO=thestartuplens1@gmail.com
NEWSLETTER_CRON_SECRET=<redacted>
```

Optional SMTP fallback for non-Render/paid hosting only (leave all three
credential fields unset when Gmail API is in use):

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=thestartuplens1@gmail.com
SMTP_PASS=<Google App Password>
SMTP_FROM=thestartuplens1@gmail.com
```

`NEWSLETTER_CRON_SECRET` is a shared secret you invent (e.g.
`openssl rand -hex 32`); the API and the scheduler must hold the same value.

When the custom domain launches, update `APP_URL` (email links), the
frontend URL, `CORS_ORIGIN`, and Google OAuth origins together.

## Render Cron job

`render.yaml` declares a cron service `the-startup-lens-weekly-digest`
running **Mondays 07:00 UTC** (Africa/Accra is UTC+0 year-round). It calls:

```bash
curl --fail -X POST "$API_URL/api/newsletter/automation/weekly-digest" \
  -H "Content-Type: application/json" \
  -H "x-cron-secret: $NEWSLETTER_CRON_SECRET" \
  -d '{}'
```

After applying the Blueprint, paste the **same** `NEWSLETTER_CRON_SECRET`
value into both the web service and the cron job in Render. Render cron
jobs are a paid service type; if you would rather not pay for one, delete
the cron service from the Blueprint and call the same endpoint from any
external scheduler (or the admin "generate weekly digest" action with
`send: true`) — the endpoint is the whole automation.

Responses: `200` with `created`/`duplicate`/`skipped` flags in `data`;
`401` for a wrong secret; `503` when `NEWSLETTER_CRON_SECRET` is unset on
the API. A `skipped: true, reason: "no_new_content"` week is normal, not
an error.

## Checking it works

1. Admin → Newsletter status should show `mailer.configured: true`,
   `mailer.provider: "gmail-api"`, the official `mailer.fromEmail`, and
   `automation.cronConfigured: true`.
2. Subscribe with a personal inbox, confirm from the email, and check the
   welcome email arrives from thestartuplens1@gmail.com.
3. Create a draft campaign, preview it, send a test to yourself, then
   send to subscribers and watch deliveries move `queued → sent`.
4. Trigger the digest once by hand (admin generate with `send: true`, or
   the curl above) and confirm a second trigger reports `duplicate: true`
   instead of sending again.

## Troubleshooting

- **`configured: false`, provider `gmail-api`** — one of
  `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN` is
  missing. Deliveries stay queued; send again after fixing the env.
- **`configured: false`, provider `none`** — neither complete Gmail API
  credentials nor complete SMTP fallback credentials are set.
- **Gmail API token refresh fails** — the refresh token was revoked,
  minted for the wrong Google account, minted without `gmail.send`, or
  expired because the OAuth app was left in Testing. Re-authorize as
  thestartuplens1@gmail.com and replace only the Render env value.
- **SMTP connection timeout on Render free** — expected: Render blocks
  outbound SMTP ports 465/587 on free web services. Use Gmail API HTTPS;
  changing between 465 and 587 will not fix it.
- **Confirmation emails not arriving** — check spam, then the admin
  subscriber list: the address should be `pending`. Resubmitting the form
  resends a fresh confirmation link.
- **Digest skipped** — no stories/drops/startups/events were created
  since the last digest. Publish something and trigger again.
- **Cron 401** — the secret on the cron job does not match the API's.

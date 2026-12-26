# Newsletter and weekly digest automation

The Startup Lens newsletter is double opt-in, sends from the official inbox
**thestartuplens1@gmail.com**, and can mail a weekly digest of new content
automatically. Nothing is ever reported as "sent" unless it was actually
handed to the SMTP server: if SMTP is not configured, signups are recorded
as `pending`, campaigns queue their deliveries, and the API/admin report
`configured: false`.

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

## One-time setup: Gmail SMTP App Password

Sending uses Gmail SMTP as `thestartuplens1@gmail.com`. Google requires an
**App Password** for SMTP — the normal account password will not work.

1. Sign in to Google as **thestartuplens1@gmail.com**.
2. Turn on **2-Step Verification** (Google Account → Security). App
   Passwords are only available with 2-Step Verification on.
3. Go to Google Account → Security → **App passwords**
   (myaccount.google.com/apppasswords), create one named e.g.
   "The Startup Lens API", and copy the 16-character password.
4. Put it in Render as `SMTP_PASS` (below). Never commit it, paste it in
   chat, or reuse it elsewhere. Revoke it in the same screen if it leaks.

Gmail sending limits apply (a few hundred recipients/day for a normal
Gmail account). Campaign sends go in batches (`batchSize`, default 50,
max 100 per request); call send again to process the next batch, and
failed deliveries are retried on the next send. If the list outgrows
Gmail, move `SMTP_HOST/USER/PASS` to a transactional provider — no code
change needed.

## Environment variables (Render web service)

Set on `the-startup-lens-api` (the Blueprint in `render.yaml` declares
them; `sync: false` values are pasted in the Render dashboard):

```env
APP_URL=https://the-startup-lens-bice.vercel.app
API_URL=https://the-startup-lens-api.onrender.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=thestartuplens1@gmail.com
SMTP_PASS=<Google App Password>
SMTP_FROM=thestartuplens1@gmail.com
SMTP_REPLY_TO=thestartuplens1@gmail.com
NEWSLETTER_CRON_SECRET=<long random secret>
```

`SMTP_PORT=587` uses STARTTLS; `465` (implicit TLS) also works.
`NEWSLETTER_CRON_SECRET` is a shared secret you invent (e.g.
`openssl rand -hex 32`); the API and the cron job must hold the same value.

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

1. Admin → Newsletter status should show `mailer.configured: true` and
   `automation.cronConfigured: true`.
2. Subscribe with a personal inbox, confirm from the email, and check the
   welcome email arrives from thestartuplens1@gmail.com.
3. Create a draft campaign, preview it, send a test to yourself, then
   send to subscribers and watch deliveries move `queued → sent`.
4. Trigger the digest once by hand (admin generate with `send: true`, or
   the curl above) and confirm a second trigger reports `duplicate: true`
   instead of sending again.

## Troubleshooting

- **`configured: false`** — one of `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`
  is missing on the API service. Deliveries stay queued; send again after
  fixing the env.
- **Gmail rejects login** — `SMTP_PASS` is not an App Password, or
  2-Step Verification was turned off (which revokes App Passwords).
- **Confirmation emails not arriving** — check spam, then the admin
  subscriber list: the address should be `pending`. Resubmitting the form
  resends a fresh confirmation link.
- **Digest skipped** — no stories/drops/startups/events were created
  since the last digest. Publish something and trigger again.
- **Cron 401** — the secret on the cron job does not match the API's.

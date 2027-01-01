# Launch operations runbook

## Production pieces

- Frontend: Vercel project owned by Dennis, root directory `frontend`.
- API: Render service `the-startup-lens-api`.
- Database: Neon Postgres. Never paste the database URL, JWT secret, or Google client secret into chat, docs, or Git.

## Required frontend environment variables

Set these in Vercel for Production and Preview, then redeploy:

```env
NEXT_PUBLIC_APP_URL=https://<production-domain>
NEXT_PUBLIC_API_URL=https://the-startup-lens-api.onrender.com/api
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<optional Search Console token>
```

Set these in Render for the API:

```env
APP_URL=https://<production-domain>
GOOGLE_CLIENT_ID=<web-client-id>
GOOGLE_CLIENT_SECRET=<web-client-secret>
GOOGLE_REDIRECT_URI=https://the-startup-lens-api.onrender.com/api/auth/google/callback
```

Add the exact frontend origin to Render `CORS_ORIGIN`, and add the full `GOOGLE_REDIRECT_URI` value to Google OAuth Authorized redirect URIs. Keep the localhost callback URL for local testing. Do not put Google credentials in the frontend environment.

## Health and monitoring

- API health: `https://the-startup-lens-api.onrender.com/api/health`
- The admin overview links to API health.
- Check Render logs after every deploy for migration errors and startup errors.
- Check Vercel Analytics weekly for top pages, referrers, and broken launch links.
- Add the production domain to Google Search Console, set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, verify, and submit `/sitemap.xml`.

## Backups and restore

1. In Neon, confirm the production branch and point-in-time restore window on the current plan.
2. Before risky migrations, create a Neon branch or manual backup/snapshot if the plan allows it.
3. Export a logical backup before launch and monthly afterwards using `pg_dump` with the private Neon connection string from the Neon dashboard. Store backups outside Git.
4. To restore, create a fresh Neon branch/database, restore the dump with `pg_restore` or `psql`, point a staging Render service at it, run health checks, then swap production `DATABASE_URL` only after verification.
5. Never test restore by overwriting production first.

## Incident checklist

1. Check frontend home, login, builders, stories, events, and admin gate.
2. Check API health and Render logs.
3. Check Neon status and recent migrations.
4. If a deploy broke production, roll back Vercel to the previous deployment and redeploy the last known-good Render commit.
5. Post a short status note to the community if login, submissions, or event links are affected.

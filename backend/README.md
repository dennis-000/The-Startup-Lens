# The Startup Lens backend

Express + TypeScript API for The Startup Lens. It uses Postgres for persistence and JWT access tokens stored in an httpOnly cookie.

The data contract lives in `../frontend/docs/BACKEND_DATA_MODELS.md`. The Next.js frontend reads public content from this API with live records only, and auth, onboarding, dashboard, startup actions, and intake forms call it with cookie sessions.

## Stack

- Node.js 22 and npm
- Express 4 with TypeScript in ESM mode
- Postgres 16 through the `pg` pool
- `jsonwebtoken` for signed access tokens
- `scrypt` from Node's `crypto` module for password hashing, with no native dependency
- Docker Compose for local Postgres

## Getting started

```bash
npm install
cp .env.example .env
docker compose up -d postgres
npm run db:migrate
npm run db:seed
npm run dev
```

The API listens on [http://localhost:4000](http://localhost:4000). `db:seed` is optional and idempotent. Stop Postgres with `docker compose down`. Data is kept in the `tsl_postgres_data` volume, so `down` does not delete it.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with `tsx watch` |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm run start` | Serve the compiled build from `dist/` |
| `npm run typecheck` | Typecheck without emitting files |
| `npm test` | Run dependency-free HTTP smoke tests |
| `npm run db:migrate` | Apply SQL migrations in filename order |
| `npm run db:seed` | Load idempotent demo accounts and content |

## Environment

Copy `.env.example` to `.env`. `.env` is gitignored.

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `CORS_ORIGIN` | `http://localhost:3000` | Comma-separated exact allowed origins for credentialed requests |
| `NODE_ENV` | `development` | `production` forces secure cookies |
| `DATABASE_URL` | `postgres://tsl:tsl@localhost:5432/the_startup_lens` | Matches `docker-compose.yml`; non-local hosts use SSL automatically |
| `JWT_SECRET` | development placeholder | Set a long random value in deployed environments |
| `JWT_COOKIE_NAME` | `tsl_access` | Name of the httpOnly access cookie |
| `JWT_EXPIRES_IN_SECONDS` | `604800` | Seven days |
| `COOKIE_SECURE` | `false` | Set `true` behind HTTPS |
| `COOKIE_SAMESITE` | `lax` | `lax`, `strict`, or `none` |
| `COOKIE_DOMAIN` | unset | Only needed for cross-subdomain cookies |
| `GOOGLE_CLIENT_ID` | unset | Google OAuth web client ID for the redirect flow |
| `GOOGLE_CLIENT_SECRET` | unset | Google OAuth web client secret used only by the backend token exchange |
| `GOOGLE_REDIRECT_URI` | unset | Full backend callback URL; must match Google Cloud Authorized redirect URIs |
| `APP_URL` | unset | Public frontend origin used after login, signup, and Google callback redirects |
| `ADMIN_EMAILS` | unset | Comma-separated emails promoted to `admin` only after Google verifies ownership during Google sign-in. Production: `asiedudennis30@gmail.com,thestartuplens2@gmail.com` |

Google sign-in uses a server-side authorization code redirect flow. `GET /api/auth/google/start` returns the Google authorization URL and sets an httpOnly state cookie. Google redirects to `GET /api/auth/google/callback`; the backend validates state, exchanges the code using `GOOGLE_CLIENT_SECRET`, verifies the returned ID token, sets the session cookie, and redirects back to `APP_URL`. Add the full `GOOGLE_REDIRECT_URI` value under Authorized redirect URIs in Google Cloud.

For a deployed frontend and API on different origins, set `CORS_ORIGIN` to the exact frontend origin (comma-separate multiple origins, such as production plus `http://localhost:3000` for local development against the deployed API), `COOKIE_SECURE=true`, and `COOKIE_SAMESITE=none` so the browser accepts the cross-site session cookie. Same-site deployments can keep `COOKIE_SAMESITE=lax`.

## Deploying the backend

The repository root contains a `render.yaml` Blueprint for the Express API. It creates a Render web service from `backend/`, runs the idempotent migrations before startup, and health-checks `/api/health`.

Before deploying, create a production Postgres database (for example Neon, Supabase, or Render Postgres) and copy its connection string. In Render, create a Blueprint from this repository and provide:

- `DATABASE_URL`: the production Postgres connection string
- `GOOGLE_CLIENT_ID`: the Google OAuth web client ID
- `GOOGLE_CLIENT_SECRET`: the Google OAuth web client secret
- `GOOGLE_REDIRECT_URI`: `https://the-startup-lens-api.onrender.com/api/auth/google/callback`

The Blueprint sets `NODE_ENV=production`, `CORS_ORIGIN=https://the-startup-lens.vercel.app,http://localhost:3000,http://localhost`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none`, and generates `JWT_SECRET`, and sets `ADMIN_EMAILS=asiedudennis30@gmail.com,thestartuplens2@gmail.com` so Dennis can open `/admin/dashboard` after signing in with Google using either email. After Render gives the API a URL such as `https://the-startup-lens-api.onrender.com`, set the frontend host variable `NEXT_PUBLIC_API_URL=https://the-startup-lens-api.onrender.com/api` and redeploy the frontend.

## API

All routes are mounted under `/api`. `GET /api/health` is public and returns `HEALTH_OK`.

### Auth

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | Public | Create an email account and issue the access cookie |
| `POST` | `/auth/login` | Public | Verify credentials and issue the access cookie |
| `POST` | `/auth/google` | Public | Verify a Google ID token, upsert the user, and issue the cookie |
| `GET` | `/auth/me` | Cookie | Return the current public user |
| `POST` | `/auth/logout` | Public | Clear the access cookie |

Missing, OAuth-only, and wrong-password logins all return the same `401 INVALID_CREDENTIALS` response so accounts cannot be enumerated.

### Builders and build logs

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/builders` | Public | List builders with `q`, `country`, `stage`, `lookingFor`, `limit`, and `page` |
| `GET` | `/builders/:username` | Public | Builder profile by username |
| `GET` | `/builders/me` | Cookie | Return the authenticated user's builder profile |
| `POST` | `/builders/me` | Cookie | Create the authenticated user's builder profile |
| `PUT` | `/builders/me` | Cookie | Update the authenticated user's builder profile |
| `GET` | `/builders/me/matches` | Cookie | Builders sharing the caller's `lookingFor` tags |
| `GET` | `/builders/:username/journeys` | Public | Build log entries for a builder |
| `POST` | `/journeys` | Cookie | Create a build log for the caller's builder profile |

A build log may only reference a startup owned by the authenticated founder, unless the caller is an admin.

### Startups

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/startups` | Public | List published startups with `q`, `category`, `stage`, `country`, `featured`, `limit`, and `page` |
| `GET` | `/startups/:slug` | Public | Published startup by slug |
| `POST` | `/startups` | Cookie | Submit a startup for review |
| `PUT` | `/startups/:id` | Cookie | Edit a startup as its founder or as an admin |
| `POST` | `/startups/:id/cheer` | Cookie | Increment the cheer count |

Startup creation and the builder's `startupIds` update happen in one transaction. New startups start as `pending`; an admin can publish one through `PUT /startups/:id`.

### Connections

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/connections` | Cookie | Sent and received introduction requests, optionally filtered by `status` |
| `POST` | `/connections` | Cookie | Send an introduction request to a builder username |
| `PATCH` | `/connections/:id` | Cookie | Accept or decline a request as its recipient, or as an admin |

One pending request is allowed per sender and target. The database enforces this with a partial unique index, not just an application check.

### Editorial content and events

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/stories` | Public | Published stories with `q`, `category`, `featured`, `limit`, and `page` |
| `GET` | `/stories/:slug` | Public | Published story by slug |
| `GET` | `/founder-drops` | Public | Founder drops with `q`, `limit`, and `page` |
| `GET` | `/founder-drops/:slug` | Public | Founder drop by slug |
| `GET` | `/events` | Public | Events with `q`, `type`, `category`, `country`, `featured`, `limit`, and `page` |

Founder drops return `data.drops` on list and `data.drop` on detail. The frontend client reads those keys. These content tables are read-only in the API today. Admin writes are not exposed yet.

### Intake

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/submissions` | Public | Startup or story submission |
| `POST` | `/contact` | Public | Contact message |
| `POST` | `/newsletter` | Public | Double opt-in subscribe `{email, name?, source, consent, website}` (honeypot) |
| `GET/POST` | `/newsletter/confirm` | Public | Confirm subscription with the emailed token |
| `GET/POST` | `/newsletter/unsubscribe` | Public | Unsubscribe with the emailed token (idempotent) |
| `POST` | `/newsletter/automation/weekly-digest` | `x-cron-secret` header | Idempotent weekly digest of new content |
| `GET` | `/admin/newsletter/status` | Admin | Subscriber/campaign/delivery counts + mailer status |
| `GET/DELETE` | `/admin/newsletter/subscribers[/export|/:id]` | Admin | Search, CSV export, delete subscribers |
| `GET/POST/PATCH/DELETE` | `/admin/newsletter/campaigns[/:id]` | Admin | Campaign CRUD |
| `POST` | `/admin/newsletter/campaigns/:id/preview|test|queue|send` | Admin | Preview, test send, queue, batched send |
| `GET` | `/admin/newsletter/campaigns/:id/deliveries`, `/admin/newsletter/deliveries` | Admin | Delivery history |
| `POST` | `/admin/newsletter/generate-weekly-digest` | Admin | Generate this week's digest (draft unless `send: true`) |

## Response envelope

Every response uses the same envelope. Success responses omit `errors`. Error responses omit `data` and include `errors` only for field-level failures.

```json
{
  "status": "success",
  "http_status": 200,
  "message": "Startups loaded",
  "data": { "startups": [] },
  "code": "STARTUPS_LISTED",
  "request_id": "uuid",
  "meta": { "total": 0, "limit": 24, "page": 1 }
}
```

```json
{
  "status": "error",
  "http_status": 400,
  "message": "Validation failed",
  "errors": { "email": ["Must be a valid email address"] },
  "code": "VALIDATION_ERROR",
  "request_id": "uuid"
}
```

`status` is always `success` or `error`. `http_status` mirrors the HTTP status. `code` is a machine-readable `SCREAMING_SNAKE_CASE` event or error code. `request_id` is a UUID generated per request. `meta` appears only where counts or pagination are useful.

Common codes include `VALIDATION_ERROR`, `AUTH_REQUIRED`, `INVALID_TOKEN`, `INVALID_CREDENTIALS`, `FORBIDDEN`, `NOT_FOUND` resource variants, and `*_ALREADY_IN_USE` conflicts. Malformed UUID or enum values are mapped to `400 VALIDATION_ERROR` before they can become a database error.

## Auth flow

On signup or login the server signs a JWT containing the user id and role, then sets it in the `tsl_access` cookie with `httpOnly`, `sameSite`, and secure settings from the environment. `requireAuth` reads and verifies that cookie for protected routes. Cross-origin frontend calls must use `credentials: "include"` and an allowed `CORS_ORIGIN`.

The JWT is never returned in the JSON body. Logout clears the cookie with the same options used to set it.

## Database and migrations

SQL migrations live in `src/db/migrations/sql/init/` and are applied in filename order by `npm run db:migrate`. They use `IF NOT EXISTS` guards so local reruns are safe.

- `001_init.sql` creates enums, tables, and lookup indexes from the data model spec.
- `002_connection_pending_unique.sql` adds the partial unique index for pending introduction requests.
- `003_enable_rls.sql` enables row-level security on all application tables. The API's owner role still has access; public PostgREST roles are locked out.

Migrations run outside the API process. Apply them after starting Postgres and before serving requests.

## Seed data

`npm run db:seed` loads demo accounts, builders, startups, build logs, stories, founder drops, events, a connection, and a newsletter subscriber. It is safe to rerun. The seeded users share the password `Password123!`, including `kwame@kudopos.test`, `aminata@terangaledger.test`, and `tunde@omnihealth.test`.

## Project layout

```text
src/
  app/              Express composition, health route, route registry, startup logs
  config/           Env and auth config loaders
  db/               Pool, migration runner, SQL migrations, seed script, DB error classifiers
  http/             Envelope, AppError, middleware, request validation
  modules/          Feature code grouped by capability
    auth/           Signup, login, Google, me, logout, cookies, password, tokens
    builders/       Profiles, matching, read/write repositories and services
    startups/       Directory, create/update, cheers, request parsing
    journeys/       Build log creation and builder timeline reads
    connections/    Introduction requests and status transitions
    stories/        Published editorial reads
    founder-drops/  Short video and audio lesson reads
    events/         Event directory reads
    submissions/    Startup and story submissions
    contact/        Contact messages
    subscribers/    Newsletter subscriptions
    users/          Shared user model and user repositories
    shared/         Cross-feature models and validators
tests/
  smoke.test.ts     HTTP checks that do not need Postgres
```

Each capability splits into small `controller`, `service`, `repo`, `mappers`, and `model` folders. Controllers stay thin and hand off business logic to services. No folder holds more than three files.

## Tests and CI

`npm test` starts the real Express app with a stub pool and checks the response envelope, protected-route guard, pagination validation, UUID validation, and founder-drops response keys. It does not replace database-backed integration testing.

`.github/workflows/ci.yml` runs `npm run typecheck`, `npm test`, and `npm run build` for the backend alongside the frontend checks.


## Admin, media and site content

- `POST /api/media/avatar` (signed-in): accepts `{contentType, dataBase64}` for a JPEG/PNG/WebP up to 768 KB, verifies the image bytes match the declared type, stores the image in the `media_assets` Postgres table, and points the builder profile at it. `GET /api/media/:id` serves it publicly with immutable cache headers.
- `GET /api/admin/overview` and `GET/PATCH/POST/DELETE /api/admin/:entity[/:id]` are admin-only (`role = 'admin'`, checked against the database on every request). Entities: users, builders, startups, stories, founder-drops, events, submissions, contact, newsletter. Featured/published/status/role changes and content creation for stories, founder drops and events are supported; deletes require confirmation in the dashboard UI.
- `GET /api/site-content` is public. `PUT/DELETE /api/site-content/:key` are admin-only and store structured JSON per page section in `site_content`. The homepage hero, footer and contact page read it with built-in fallbacks, so an empty table renders the current site unchanged.
- Admin bootstrap: set `ADMIN_EMAILS` (comma-separated) on the backend. Listed emails are promoted to admin only after Google verifies ownership during Google sign-in; email/password signup never grants admin; no personal email is hardcoded in application logic.


## Newsletter

Double opt-in subscriptions, campaigns with queued deliveries, and an
idempotent weekly digest, sent from the official inbox
`thestartuplens1@gmail.com`. Gmail API over HTTPS is preferred (Render
free blocks SMTP ports 465/587); SMTP is fallback only when no Gmail API
credentials are present. Without a complete provider configuration
nothing is reported as sent: signups stay `pending` and campaigns queue.
Founder drops expose `storySlug`, `startupSlug` and `sourceUrl`.
Full setup (Gmail API OAuth, Render env, weekly cron):
[`../docs/newsletter-automation.md`](../docs/newsletter-automation.md).

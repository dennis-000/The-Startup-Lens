# The Startup Lens

An editorial platform for discovering the builders, startups, stories, and everyday realities shaping Africa's next generation of technology.

The public site is a dark, interactive marketing experience built around a single idea: look closer at the work before the headlines catch up.

## Stack

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS v4 with project tokens in `src/app/globals.css`
- Framer Motion for entrance, scroll, and text animations
- Backend API client in `src/lib/api` using cookie credentials
- Legacy Firebase helpers in `src/lib/firebase`
- Lucide icons

## Getting started

Requires Node.js 22 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start the backend API on `http://localhost:4000` for auth, dashboard, onboarding, startup actions, and intake forms. Public pages render live API content only and show empty states when the API returns no records or is unavailable.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Typecheck without emitting |

## Environment

Copy the values into `.env.local` for local development. The API base URL defaults to `http://localhost:4000/api`; the app URL defaults to `http://localhost:3000`.

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Optional integrations:

```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_YOUTUBE_CHANNEL_ID=
NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL=
NEXT_PUBLIC_WHATSAPP_CHANNEL_URL=
```

The legacy Firebase helper in `src/lib/firebase/config.ts` still reads `NEXT_PUBLIC_FIREBASE_*` values, but current pages use the backend API.

### Google sign-in

Google sign-in uses a server-side OAuth redirect flow. The frontend renders a custom button that asks `GET /api/auth/google/start` for the Google authorization URL, then navigates the browser there. Google redirects back to the backend callback, which exchanges the code, sets the session cookie, and redirects to the app. No Google script or OAuth credentials are loaded in the browser.

Google OAuth configuration lives in the backend environment:

- `GOOGLE_CLIENT_ID=<client-id>`
- `GOOGLE_CLIENT_SECRET=<client-secret>`
- `GOOGLE_REDIRECT_URI=<backend callback URL>`
- `APP_URL=<frontend origin>`

Add the full `GOOGLE_REDIRECT_URI` value under **Authorized redirect URIs** in Google Cloud, for example:

```text
http://localhost:4000/api/auth/google/callback
https://the-startup-lens-api.onrender.com/api/auth/google/callback
```

Because `NEXT_PUBLIC_*` values are bundled at build time, redeploy the frontend after changing `NEXT_PUBLIC_API_URL`.

## Routes

| Route | Description |
| --- | --- |
| `/` | Landing page and the main Lens story |
| `/discover` | Searchable index across builders, startups, and stories |
| `/stories` | Story listing |
| `/stories/[slug]` | Story detail |
| `/builders` | Builder directory with URL-backed search and filters |
| `/builders/[username]` | Builder profile and journey |
| `/startups` | Startup directory with URL-backed search and filters |
| `/startups/[slug]` | Startup profile, founders, needs, and voice dispatch |
| `/founder-drops` | Founder video drops |
| `/founder-drops/[slug]` | Founder drop detail |
| `/about` | What the Lens is, why it exists, and how it operates |
| `/contact`, `/events`, `/privacy`, `/submit` | Supporting marketing pages |
| `/login`, `/signup` | Authentication |
| `/admin/dashboard` | Admin surface |

`/builders`, `/startups`, and `/discover` read search and filter state from the URL so a copied link restores the same view.

## Content and data

The frontend reads public content exclusively from the backend API. There are no demo datasets or fallback records: public pages render empty states when the API returns no records, and detail pages return 404 for unknown slugs or usernames.

- `src/lib/api/public.ts` fetches builders, startups, stories, founder drops, and events for public pages.
- `src/lib/api/auth.ts` and `src/lib/api/client.ts` handle cookie-based auth and credentialed API requests.
- `src/lib/api/builders.ts` covers builder profiles, matches, journeys, startups, connections, and cheers.
- `src/lib/api/intake.ts` posts submissions, contact messages, and newsletter signups.
- `src/data/startupTaxonomy.ts` defines startup categories, stages, countries, and flag helpers.
- `src/lib/firebase/*` contains legacy Firebase helpers that are not used by the current pages.

## Project structure

```text
src/
  app/
    (marketing)/      public pages
    (auth)/           login and signup
    admin/            admin dashboard
  components/
    about/
    builders/
    discovery/
    startups/
    stories/
    landing/
    shared/           reusable primitives and design-system pieces
  data/               demo fallback content
  lib/
    api/              backend API client modules
    firebase/         legacy Firebase helpers
```

Feature folders are grouped by capability first. A folder never holds more than three files, and `.ts` files live in model, state, or hook subfolders instead of being mixed with `.tsx` components.

Reusable pieces such as `HighlightText`, `LensRotatingText`, `SectionHeading`, `Select`, `Reveal`, and `AfricaOutline` live in `src/components/shared`.

## Design system

The redesigned pages use a dark editorial palette with flat surfaces and rounded cards. Gradients, glows, and shadows are avoided in this pass.

- Dark tokens are scoped with `html:has(.lens-theme-dark)` so the page, navbar, and footer share the same values without a theme provider.
- Shared chrome uses `.lens-chrome-dark`, which keeps navigation and footer dark on pages that have not been redesigned yet.
- Core tokens include `tsl-black`, `tsl-black-soft`, `tsl-surface`, `tsl-white`, `tsl-white-soft`, `tsl-grey`, `tsl-dark-grey`, `tsl-blue`, and `lens-cream`.
- Hero highlights use the rounded `HighlightText` block or the shared `LensRotatingText` wrapper.
- Motion respects reduced-motion preferences, including the hero rotators and the About operating timeline.

## CI

`.github/workflows/ci.yml` runs on pushes to `main`, pull requests, and manual dispatch. The frontend job:

1. Installs with `npm ci` on Node 22 with npm caching.
2. Runs `npm run lint`.
3. Runs `npx tsc --noEmit`.
4. Runs `npm run build`.

A separate backend job runs typecheck, tests, and build for `backend/`. Run the same checks locally before pushing.

## Deployment

The app deploys as a standard Next.js project, for example on Vercel. Set the environment variables above in the host, including the deployed backend URL in `NEXT_PUBLIC_API_URL` and the Google client ID, then run `npm run build`. The production server starts with `npm run start`.

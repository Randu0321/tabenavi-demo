# 食べナビ — TABENAVI
npm run dev 
http://localhost:3000
A responsive, working multicultural restaurant discovery demo with a warm editorial design, an interactive **Three.js food hero**, five cuisine collections, a five-language interface, server-side AI, real OAuth accounts, durable favorites/reviews, and transactional database-backed **demo reservations**.

## What is included

The home page connects to Explore, five dedicated cuisine collections, all 25 restaurant detail routes, searchable categorized menus, reviews, reservations, favorites, profile, a floating chatbot, and a dedicated preference-based AI assistant. English is the default; Japanese, Nepali, Simplified Chinese and Korean switch without reload. Monetary amounts use JPY and dates use locale-aware formatting. Reservation slots are Japan Standard Time.

The hero is **real-time WebGL/Three.js animation, not an embedded MP4**. It combines an illustrative food composition on a perspective plane with true 3D floating ingredient meshes and particles, gentle camera/mouse/scroll movement, a pause control, visibility-aware rendering, a capped pixel ratio, and a static reduced-motion/WebGL fallback. Framer Motion provides a restrained page entrance.

## Important data boundaries

**All 25 restaurant names represent fictional demo listings, not verified businesses.** Menus, prices, atmospheres, food imagery, capacity slots and bookings are illustrative. No real addresses, phone numbers, operating hours, ratings, dietary certifications, customer reviews or live restaurant availability are fabricated. AI-generated food imagery does not depict the fictional restaurants. There are no seeded customer reviews. A successful reservation means only a database record in this application; nothing is sent to a restaurant and no payment is collected.

## Stack and project structure

The implementation uses the available managed infrastructure: **React 19 / TypeScript / Vite / Tailwind CSS**, **Express / tRPC**, **MySQL / Drizzle ORM**, **Three.js**, **Framer Motion**, and **i18next**. React and Node fulfill the requested full-stack architecture; Vite/Express and MySQL/Drizzle substitute for the preferred Next.js and PostgreSQL/Prisma stack. There is no unused PostgreSQL schema implying that it is running.

| Path | Responsibility |
| --- | --- |
| `client/src/pages` | Routed home, discovery, restaurant, assistant and account experiences |
| `client/src/components` | Shared design, restaurant cards, WebGL hero, reservation and chat interfaces |
| `client/src/locales` | Complete English/Japanese/Nepali/Chinese/Korean interface dictionaries |
| `shared/catalog.ts` | Canonical typed fictional restaurant/menu catalog |
| `server/routers.ts` | Validated public/protected tRPC procedures |
| `server/reservations.ts` | Transactional capacity, idempotency and ownership logic |
| `server/ai.ts` | Secure grounded AI provider calls |
| `server/_core` | OAuth, session validation, request context and hosting |
| `drizzle` | Database schema and additive versioned migrations |
| `scripts/seed.ts` | Idempotent categories/restaurants/menu seed; no fake accounts/reviews/bookings |

## Run locally

Use **Node.js 22+**, **pnpm 10.18.0**, and **MySQL 8+**. A real OAuth provider configuration is required to use authenticated favorites, reviews and reservations. Browsing and menus remain accessible without signing in. AI requires one configured server-side provider. The managed Preview already has its database and AI service configured.

```bash
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install --frozen-lockfile
cp .env.example .env
# Edit .env: configure your MySQL DATABASE_URL and OAuth/AI variables.
pnpm db:migrate
pnpm tsx scripts/seed.ts
pnpm dev
```

Open `http://localhost:3000` for public discovery. The default OAuth/session cookie configuration is **SameSite=None; Secure** for the public HTTPS cross-site Preview. Use an HTTPS development reverse proxy and an accepted OAuth callback origin for authenticated local development. Do not disable authentication, forge a Preview user, or remove nonce/session checks to make local login appear functional.

```bash
pnpm check
pnpm test
pnpm build
pnpm start
```

`pnpm start` serves both the built frontend and backend. `PORT` is honored on `0.0.0.0`. `GET /api/health` is unauthenticated. `client/public/tabenavi-routes.json` lists the complete page route set.

## Authentication

Secure tabenavi OAuth supplies sign-in and account creation; the same provider manages forgotten-password recovery. The `/login`, `/signup` and `/forgot-password` pages provide the appropriate provider entry rather than storing application passwords. The callback is `/api/oauth/callback` on the actual browser-visible origin. Configure the project ID, OAuth portal/API and JWT verification secret via the deployment environment. The application validates OAuth nonce binding and project-specific signed sessions; it never simulates logged-in users. Private favorites, reservations and review history are scoped to the authenticated user's ID. Logout clears the application's session and the Preview token cache.

## Database and reservations

Apply committed migrations once, then seed the catalog. Existing users are preserved. Each fictional restaurant/day/time has a capacity row with 20 demo seats. Bookings allow 1–12 guests within 90 days, using future JST slots only. Server transactions lock capacity, check remaining seats, prevent duplicate active bookings and retry duplication, create the durable reservation, and only then return confirmation. Cancellation checks ownership and releases capacity transactionally. Contact fields are never returned by public discovery endpoints.

The managed development and deployed environments share the same database. Do not run destructive test cleanup against it. See `README-backend.md` for full schema, API and security details.

## AI configuration and safeguards

The managed project supplies `tabenavi_API_URL` and server-only `tabenavi_API_KEY`; it uses the live-catalog `gpt-5-mini` model. For standalone use, configure `OPENAI_API_KEY` and an OpenAI-compatible `OPENAI_BASE_URL` (normally `https://api.openai.com/v1`). No key is prefixed with `VITE_` or exposed to the browser. Calls have bounded history/input and rate limits. Provider failures return a real unavailable/error state, never a fabricated substitute answer.

Chat is grounded in the canonical catalog and website/demo reservation rules. Recommendations deterministically match cuisine, sample budget and demo atmosphere, then validated AI intent/entity decisions drive vetted localized explanations. City, halal/vegetarian/allergen requirements, ratings and actual availability are explicitly unverified. Manual city input does not imply a proximity match. No location permission is requested because there are no verified coordinates.

Before connecting real restaurant data, persist verified location/contact/hours/prices/dietary provenance and update the catalog repository/service. Before real bookings, replace demo capacity with the restaurant's authoritative availability and confirmation integration. Add a maps provider only after verified coordinates exist. Never expose provider credentials to the client.

## Reviews and moderation

Only real approved submissions are public. Authenticated submissions are length-validated/sanitized, stored as `pending`, and limited to one review per user/restaurant by a database unique index. An administrator must verify and moderate submissions before changing status to `approved`; this demo does not auto-publish reviews or provide a public moderation bypass. No synthetic reviews are created. A production moderation dashboard/workflow, content policy and customer verification should be added before real use.

## Portable ZIP assets

The requested ZIP bundles the generated food WebP files under `client/public/images`. Its packaged `shared/catalog.ts` references those local assets so food images do not depend on the managed storage namespace. The managed Preview source keeps authoritative `/tabenavi-storage/` asset URLs. Images are AI-generated illustrative compositions; search-reference photographs are not redistributed. Native font families are loaded from Google Fonts with system fallbacks, so internet access improves typography but is not required to read the interface.

## Production hardening still needed

This is a functioning demonstration, not a claim of production readiness. Add verified restaurant data and contracts, real availability/maps, a production review moderation workflow, privacy/retention policy, backups, monitoring and error reporting, accessibility and Core Web Vitals measurements under target conditions, and shared Redis/API-gateway rate limiting for multiple server instances. In-memory rate limits reset on process restart. AI output is accepted only as a validated intent and canonical restaurant IDs. All displayed factual answers come from vetted locale templates and catalog values, not unchecked model prose. External menu translation is deliberately limited because ingredients and dietary suitability cannot be verified. Behind an unspecified proxy, the conservative limiter uses the socket address, so visitors may share an IP quota; configure a trusted gateway and shared limiter before production.

## Validation

TypeScript and the production frontend/server build are checked. Unit tests validate booking dates/capacity, protected access and backend safeguards without altering shared data. The included read-only public API smoke script checks five-by-five listings, menu/details/search/ordering behavior, review empty states, future demo slot availability, and optional real AI responses. OAuth handoff requires the user's identity-provider interaction; no unauthenticated test is represented as a successful real login or real booking.

```bash
pnpm tsx scripts/smoke-public.ts
TEST_AI=1 pnpm tsx scripts/smoke-public.ts
```

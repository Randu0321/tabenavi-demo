# TABENAVI backend

The TABENAVI backend is **Express + tRPC + Drizzle/MySQL**. It serves 25 explicitly fictional catalog listings from `shared/catalog.ts`; illustrative menus, prices, restaurant listings, availability slots, and reservations are all **demo data**. It deliberately has no verified business addresses, contact details, hours, location data, dietary claims, ratings, or synthetic reviews.

## Setup

The managed environment supplies `DATABASE_URL` and tabenavi OAuth/runtime credentials. Never put any of these values in the client or commit them.

| Variable | Required for | Notes |
| --- | --- | --- |
| `DATABASE_URL` | catalog seed and all durable private data | MySQL DSN; used server-side only |
| `tabenavi_PROJECT_ID`, `tabenavi_OAUTH_API_URL`, `tabenavi_JWT_SECRET` | real tabenavi OAuth sessions | Provider configuration; auth is not faked |
| `tabenavi_API_URL`, `tabenavi_API_KEY` | preferred server AI provider | Used only by `server/ai.ts` with `gpt-5-mini` |
| `OPENAI_API_KEY` + `OPENAI_BASE_URL` (or `OPENAI_API_BASE`) | standalone ZIP fallback AI | OpenAI-compatible server-side fallback only |

```bash
# Generate/apply additive migrations. Existing tabenavi OAuth users are never dropped.
pnpm db:push

# Upsert only canonical demo categories, restaurants, and menu items.
pnpm tsx scripts/seed.ts

# Validate server and project TypeScript, then run no-write unit tests.
pnpm check
pnpm test

# Local server
pnpm dev
```

`drizzle/0001_faulty_scrambler.sql` is additive: it creates catalog, menu, favorites, reviews, reservations, and capacity tables and leaves `users` intact. The seed script has no delete statements and does not insert reviews, ratings, user identities, or reservations; rerunning it is safe.

## Authentication and private data

`auth.me` is public and reports the real tabenavi OAuth session or `null`; `auth.logout` clears the real session cookie. The OAuth callback in `server/_core/oauth.ts` keeps using the existing provider exchange, nonce validation, and `users` table. There is **no preview account, password authentication, or fabricated user session**.

Protected endpoints require that real session. `auth.profile({ name })` updates only the authenticated user record. Favorites, submitted reviews, and reservation contact details are scoped to `ctx.user.id`.

## tRPC API contracts

All procedures are under `/api/trpc`. `DemoRestaurant` is the canonical object from `shared/catalog.ts`:

```ts
type DemoRestaurant = {
  id: string; name: string; categoryId: string; categoryKey: string;
  cuisine: string; image: string; images: string[]; priceMin: number; priceMax: number;
  atmosphere: string; dishes: string[]; isDemo: true; location: null; rating: null;
  hours: null; dietaryVerified: false; menu: MenuItem[];
};
```

### `restaurants`

| Procedure | Input | Response |
| --- | --- | --- |
| `restaurants.list` | optional `{ query?: string; category?: string; sort?: 'recommended' \| 'priceLow' \| 'priceHigh' \| 'rating'; limit?: number; offset?: number }` | `DemoRestaurant[]`; `rating` sort remains catalog order because ratings are unavailable |
| `restaurants.detail` | `{ id: string }` | `DemoRestaurant` or `NOT_FOUND` |
| `restaurants.reviews` | `{ restaurantId: string; sort?: 'newest' \| 'highest' \| 'lowest'; rating?: number }` | approved-only `Array<{id:number; rating:number; body:string; createdAt:Date}>` |
| `restaurants.review` **protected** | `{ restaurantId: string; rating: 1..5; body: string }` | `{id?:number; restaurantId:string; rating:number; body:string; status:'pending'}` |
| `restaurants.myReviews` **protected** | none | private `Array<{id; restaurantId; restaurantName; rating; body; status; createdAt}>` |

Reviews are normalized/sanitized, must be 10–2,000 characters after sanitization, and begin as `pending`. A database unique key on `(userId, restaurantId)` prevents duplicates. Only genuinely approved records are public; the seed creates no reviews.

### `favorites`

| Procedure | Input | Response |
| --- | --- | --- |
| `favorites.list` **protected** | none | `DemoRestaurant[]` |
| `favorites.toggle` **protected** | `{ restaurantId: string }` | `{ saved: boolean }` |

### `reservations`

| Procedure | Input | Response |
| --- | --- | --- |
| `reservations.availability` | `{ restaurantId:string; date:'YYYY-MM-DD'; guests:1..12 }` | `{ times: string[]; isDemo: true }` |
| `reservations.create` **protected** | `{ restaurantId; date; time; guests; name; email; phone?; requests?; idempotencyKey }` | `{ id:number; restaurantId:string; restaurantName:string; date:string; time:string; guests:number; status:'confirmed'\|'cancelled'; isDemo:true }` |
| `reservations.mine` **protected** | none | array of the same reservation record shape, only for the caller |
| `reservations.cancel` **protected** | `{ id:number }` | same reservation record with `status:'cancelled'` |

All reservation date/times use **JST**. The server accepts only a real future catalog slot inside a 90-day horizon and 1–12 guests. A `(restaurantId, reservationDate, reservationTime)` capacity row is initialized and row-locked in a transaction; a demo slot has capacity 20. Creation uses both per-user idempotency keys and a unique active-slot key, so retrying a request returns the original durable record and concurrent creation cannot overbook. Cancellation locks the reservation and capacity row, checks ownership, decrements capacity transactionally, and clears the active key. These records are **not transmitted to restaurants**.

### `assistant`

| Procedure | Input | Response |
| --- | --- | --- |
| `assistant.chat` | `{ messages: Array<{role:'user'\|'assistant';content:string}>; locale:'en'\|'ja'\|'ne'\|'zh'\|'ko' }` (1–12 messages, 1,000 characters each) | `{ reply: string }` |
| `assistant.recommend` | `{ cuisine?; city?; budget:number; dietary?; atmosphere?; guests:number; date?; time?; locale }` | `{ restaurants: DemoRestaurant[]; explanation:string; reasons:Record<string,string> }` |

The model is `gpt-5-mini` (verified against the live tabenavi model catalog during implementation). The backend sends the canonical catalog with a strict intent/entity schema. It rejects unknown IDs and extra fields, never forwards free-form model prose, and renders catalog facts in vetted localized templates. Recommendation selection is deterministic on supplied cuisine, demo minimum price, and demo atmosphere; the model returns only a validated intent and canonical IDs; server templates render every factual answer and localized explanation. City, dietary/halal/vegetarian requirements, ratings, location, and live availability are explicitly **not verified** and never treated as matches. Overlong histories/input are rejected. If the configured AI provider is unavailable or fails, the API returns `SERVICE_UNAVAILABLE`; it never substitutes a fabricated answer.

## Security and operational limitations

- Sensitive review, reservation, and AI procedures have both **per-user and socket-address** in-memory rate limits; untrusted forwarding headers are ignored and the bucket map is bounded/pruned. Visitors behind an unspecified proxy share a conservative quota. This is intentionally a single-process demo limiter; use Redis or an API-gateway rate limiter before multi-instance deployment.
- Database foreign keys and indexes cover user ownership, restaurant/catalog references, review duplicate protection, favorites, capacity slots, active reservation slots, and idempotency keys.
- The capacity check is MySQL transactional and durable; availability is a non-locking read and can become stale before a separate create call, which is expected—the transaction is the final authority.
- AI credentials and DSNs remain in environment variables. No secret is exposed in tRPC responses, client code, docs, or seed output.
- This demo does not make claims of production readiness, handle payments, or contact real restaurants.

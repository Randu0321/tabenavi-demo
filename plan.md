# TABENAVI implementation

Build the user's full demo product using the initialized React 19 / TypeScript / Vite client and Express / tRPC Node server with managed MySQL and Drizzle. These substitute for the preferred Next.js/PostgreSQL/Prisma stack to use available durable infrastructure. All real business information is absent: the 25 named listings, menus, prices and capacity slots are explicitly demo data. No fabricated ratings, addresses, contacts, opening hours, halal certifications or customer reviews. Reservations remain demo bookings, created transactionally before confirmation. Authentication uses real tabenavi OAuth; sign-up and password recovery are provider-managed.

## Design
User-selected warm cream, charcoal, deep red and gold, interpreted as a contemporary editorial food journal. Principles: evocative photography, unusually generous whitespace, bold typographic hierarchy and honest data labels. Cream provides warmth, charcoal anchors copy, paprika red identifies primary actions, muted gold supplies small accents. Layout: asymmetric split hero, large food still life on the right, oversized headline on the left, search bridging the hero base, five cuisine cards then curated discoveries and a warm AI callout. Signature motifs: hand-drawn circular accent, red pill labels and a bowl/chopsticks brand mark. Typography: DM Sans UI paired with elegant DM Serif Display italic accents; Noto Sans language fallbacks. Brand: a considered way to find a taste of home and something new; welcoming, worldly, curious. Voice: 'A world of flavor. A little closer.' / 'Tell us what you’re craving.' Logo: bowl with chopsticks, Japanese wordmark and small letterspaced TABENAVI. Signature color: burnt paprika #ab392b.

Hero: generated premium food composition rendered on a 3D Three.js plane with subtle depth, floating 3D ingredient shapes and warm particles. Mouse/camera and scroll motion, gentle bobbing, capped device pixel ratio, lazy loading, static image on reduced motion/WebGL failure. Framer Motion for tasteful entrances and card interactions.

## Structure
- `client/src/components`: shared header/footer/cards, hero, chatbot and reservation form.
- `client/src/pages`: Home, Explore (category route), Restaurant, Assistant, Account, Favorites, Reservations, Auth.
- `client/src/locales`: organized en/ja/ne/zh/ko translations via i18next.
- `shared/catalog.ts`: canonical typed demo categories, 25 restaurants and illustrative menus shared by client/seed/AI.
- `server/routers.ts` / feature routers: input schemas, authenticated favorites/reviews/reservations, public discovery/availability, rate-limited server-side AI.
- `drizzle`: users/categories/restaurants/menu items/reviews/favorites/reservations/slot capacity schema and additive migrations.
- `scripts`: idempotent seed and supporting setup.
- `client/public`: portable food assets, favicon and route manifest.

Search checks names/cuisine/dish; location cannot match unverified sample locations. Explore has cuisine filters, demo price ordering, rating-unavailable explanation and progressive loading. Details have gallery, searchable categorized demo menu, verified-information empty states, honest review empty state and protected moderated review form. Reservations collect date/time/guests/name/contact/requests, backend validates future date, capacity and duplicates, ownership required for cancellation/history. Assistant accepts cuisine/city/budget/dietary/atmosphere/group/date/time, recommends catalog matches without asserting unverified restrictions or distances. All interface text is localized without page reload; date/currency use Intl. No location permission needed without verified locations. Maps intentionally unavailable until verified coordinates are configured.

Security includes OAuth nonce validation, real session checks, protected ownership, Zod input validation, rate limits, transaction-safe booking, duplicate review protection and no front-end secrets. Deliver working Preview, source ZIP with assets, migrations/seed, .env.example and thorough README configuration/limitations.

# TABENAVI updates

1. **Colour** — New emerald + saffron palette on soft mint ivory, replacing the
   previous paprika red / cream / gold scheme (light and dark themes).
2. **Chatbot** — Works with no AI API key. When no external provider is
   configured (or it fails), answers are generated locally from the website
   catalog (`shared/catalog.ts`): cuisine/dish/budget/atmosphere matching,
   menu, reservation, dietary and navigation intents in all 5 locales.
3. **AI assistant** — Recommendations and chat are grounded only in the
   website's own restaurants/menus. Exact budget/atmosphere combinations with
   no match now return the closest places in the requested cuisine instead of
   an empty result. An external provider (OPENAI_API_KEY) is optional.
4. **Reservations** — Complete end-to-end: availability, booking with
   capacity/idempotency/duplicate protection, my reservations, and
   cancellation releasing capacity. Verified with a fresh database:
   register → availability → create → list.
5. **Database (SQLite)** — Completed. No MySQL server needed. On first start
   the server creates all tables in `data/tabenavi.db` and seeds
   5 categories, 25 restaurants and 150 menu items automatically.
   See `SQLITE_SETUP.md`. Health check: `/api/health` → `sqlite-ready`.
6. **Background loop video** — Main page hero keeps its full-width looping
   video; My Page headers (Profile, Favorites, Reservations) now have a
   looping `cooking.mp4` background banner. Both are muted, inline, have a
   poster fallback, and respect `prefers-reduced-motion`.

## Run

```powershell
npm install --legacy-peer-deps
Copy-Item .env.example .env   # only if .env does not exist yet
npm run dev
```

Open http://localhost:3000 — sign up, then book a reservation from any
restaurant page.
7. **Dark luxury redesign** — Whole site restyled to the reference look:
   black/charcoal background, cream + gold accents, elegant serif uppercase
   headings, centred hero over the looping video with slow zoom, pill buttons,
   a Daily Dish + Menu board section (Appetizers/Dinner/Desserts/Beverages
   tabs with dotted price leaders, items from the website catalog), and an
   "Indulge in an unforgettable culinary experience" reserve CTA. Scroll-in
   fade/slide animations, card hover lift + image zoom, menu item stagger.
8. **Profile background, languages, reviews, themes, restaurant info**
   - My Profile / Favorites / Reservations / Login: full-page background
     image with slow zoom, dark overlay and glass panels.
   - All 5 languages (EN/JA/NE/ZH/KO) verified complete; new luxury
     sections localized too.
   - Reviews now publish immediately and appear in the list (previously
     stuck in "pending" with no approval step).
   - Dark theme is the default; light theme (cream/gold) works via the
     header toggle and is remembered.
   - Every restaurant now has location, address, nearest station, opening
     hours, closed day, phone, email and rating filled in (demo data),
     shown on cards and the detail page with a Google Maps link.
9. **Light-mode profile hero fix + demo payment options**
   - My Profile hero title/subtitle stay white on the dark video in light mode.
   - Reservation form now has payment method selection (demo only, no real
     payment, card details never stored): Pay in store; Credit/debit card
     with VISA/Mastercard/AMEX/JCB icon badges and demo card fields; QR
     payment with PayPay / d払い / au PAY / 楽天ペイ icon badges and a demo
     QR code. Chosen method is saved with the reservation (new
     `paymentMethod` column, auto-migrated) and shown in My Reservations.
     Labels localized in all 5 languages.
10. **Location map image** — Every restaurant page now shows a stylized
    dark-luxury map image (streets, park/river shapes, animated gold pin,
    area name) instead of only a "View on map" button. Clicking the map
    opens the restaurant's address in Google Maps. Drawn locally as SVG,
    so it always loads with no API key.
11. **Dietary preferences** — Every restaurant now lists dietary options
    (vegetarian / vegan / halal / gluten-free / spice level adjustable /
    allergen info) as gold chips on its page, localized in all 5 languages.
12. **Animated language switcher** — Header language dropdown replaced with
    a flag-icon pill button and animated menu: circular flag icons
    (🇬🇧 🇯🇵 🇳🇵 🇨🇳 🇰🇷), native language names, staggered slide-in items,
    flag flip animation on change, rotating chevron, gold hover/selected
    states. Works in dark and light themes.
13. **Restaurant gallery video** — Each restaurant page's two gallery
    photos are now one looping food video (left, muted autoplay) plus one
    restaurant photo (right). All 25 restaurants have their own different
    6-second clip in `client/public/video/restaurants/<id>.mp4` (different
    scenes/crops/colour grades cut from the site's food videos).
14. **3D animated logo** — TABENAVI logo is now a gold 3D bowl with
    chopsticks, rising steam, orbiting dashed ring, sparkle, soft shadow
    and shine-sweep brand text. It floats/tilts in 3D continuously and
    does a full spin on hover (header and footer).

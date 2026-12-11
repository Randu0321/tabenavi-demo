# TABENAVI — Windows quick start

1. Open the extracted project folder in VS Code.
2. Install dependencies:
   ```powershell
   npm install --legacy-peer-deps
   ```
3. If no `.env` exists yet, create one (do not overwrite an existing `.env`):
   ```powershell
   Copy-Item .env.example .env
   ```
4. Start the site:
   ```powershell
   npm run dev
   ```
5. Open http://localhost:3000

That's all — no database commands are needed. On first start the server
automatically creates the SQLite tables in `data/tabenavi.db` and seeds
5 categories, 25 demo restaurants and 150 menu items. Existing users and
reservations are kept. To confirm, open http://localhost:3000/api/health —
it should report `"database": "sqlite-ready"`.

## Notes

- Do **not** run `npm run db:push` — that is a legacy MySQL/Drizzle step and
  is not part of this SQLite setup. `npm run db:seed` exists but is optional;
  seeding already happens automatically.
- The chatbot and AI assistant work from the website's own catalog with no
  AI API key. An external provider key in `.env` is optional.
- Local email/password signup and login work in development. Before any
  public deployment, set a long random `tabenavi_JWT_SECRET` in `.env`.
- New reviews publish immediately and appear in the restaurant's review list.
- Reservation payment options (pay in store, credit/debit card, QR payment
  apps such as PayPay, d払い, au PAY, 楽天ペイ) are a **demo only** — no real
  payment is taken and no card details are saved. The chosen method is stored
  with the reservation and shown under My Reservations.
- Restaurant names, menus, prices, locations and contact details are demo
  data, not verified real businesses. Some photos are hosted remotely
  (Unsplash) and need an internet connection.
- Dark theme is the default; use the sun/moon button in the header for the
  light cream/gold theme. The choice is remembered.
- Run `npm run check` to check TypeScript. Do not run
  `npm audit fix --force` blindly.

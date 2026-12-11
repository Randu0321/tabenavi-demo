# TABENAVI database setup (SQLite — completed)

The local database is **SQLite** (`data/tabenavi.db`). No MySQL server,
Workbench, username or password is needed.

## Run it

```powershell
npm install --legacy-peer-deps
Copy-Item .env.example .env   # only if .env does not exist yet
npm run dev
```

Open http://localhost:3000

On first start the server automatically:

1. Creates all tables (users, categories, restaurants, menu_items, reviews,
   favorites, reservations, reservation_slot_capacity) if they are missing.
2. Seeds the website catalog: 5 categories, 25 restaurants and their menus.
3. Keeps existing users and reservations — seeding is idempotent and safe to
   repeat (`npm run db:seed` does the same thing manually).

Check it worked: open http://localhost:3000/api/health — it should report
`"database": "sqlite-ready"`.

## Notes

- Local email/password signup and login work against the SQLite `users`
  table; passwords are stored as scrypt hashes, never in plain text.
- Reservations, favorites and reviews are stored in SQLite and scoped to the
  signed-in user.
- The old MySQL SQL files in `drizzle/*.sql` are legacy and are **not** used
  by the SQLite setup. Do not run them.
- Before deploying publicly, set a long random `tabenavi_JWT_SECRET` in
  `.env` and use HTTPS.
- Back up `data/tabenavi.db` to keep accounts and reservations.

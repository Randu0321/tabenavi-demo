import { eq } from "drizzle-orm";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "../drizzle/schema";
import { categories, menuItems, restaurants, type InsertUser, users } from "../drizzle/schema";
import { categories as catalogCategories, restaurants as catalogRestaurants } from "../shared/catalog";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;
let _init: Promise<void> | null = null;

const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS users (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, openId text NOT NULL, name text, email text, passwordHash text, loginMethod text, role text DEFAULT 'user' NOT NULL, createdAt integer DEFAULT (unixepoch()) NOT NULL, updatedAt integer DEFAULT (unixepoch()) NOT NULL, lastSignedIn integer DEFAULT (unixepoch()) NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS users_openId_unique ON users (openId);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email);
CREATE TABLE IF NOT EXISTS categories (id text PRIMARY KEY NOT NULL, label text NOT NULL, country text NOT NULL, flag text NOT NULL, image text NOT NULL, isDemo integer DEFAULT true NOT NULL, createdAt integer DEFAULT (unixepoch()) NOT NULL, updatedAt integer DEFAULT (unixepoch()) NOT NULL);
CREATE TABLE IF NOT EXISTS restaurants (id text PRIMARY KEY NOT NULL, categoryId text NOT NULL REFERENCES categories(id) ON UPDATE cascade ON DELETE restrict, name text NOT NULL, cuisine text NOT NULL, image text NOT NULL, imagesJson text NOT NULL, priceMin integer NOT NULL, priceMax integer NOT NULL, atmosphere text NOT NULL, dishesJson text NOT NULL, isDemo integer DEFAULT true NOT NULL, createdAt integer DEFAULT (unixepoch()) NOT NULL, updatedAt integer DEFAULT (unixepoch()) NOT NULL);
CREATE INDEX IF NOT EXISTS restaurants_category_idx ON restaurants (categoryId);
CREATE TABLE IF NOT EXISTS menu_items (id text PRIMARY KEY NOT NULL, restaurantId text NOT NULL REFERENCES restaurants(id) ON UPDATE cascade ON DELETE cascade, name text NOT NULL, section text NOT NULL, price integer NOT NULL, image text NOT NULL, descriptionKey text NOT NULL, dietaryVerified integer DEFAULT false NOT NULL, isDemo integer DEFAULT true NOT NULL, createdAt integer DEFAULT (unixepoch()) NOT NULL, updatedAt integer DEFAULT (unixepoch()) NOT NULL);
CREATE TABLE IF NOT EXISTS reviews (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, userId integer NOT NULL REFERENCES users(id) ON UPDATE cascade ON DELETE cascade, restaurantId text NOT NULL REFERENCES restaurants(id) ON UPDATE cascade ON DELETE cascade, rating integer NOT NULL, body text NOT NULL, status text DEFAULT 'pending' NOT NULL, createdAt integer DEFAULT (unixepoch()) NOT NULL, updatedAt integer DEFAULT (unixepoch()) NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS reviews_one_per_user_restaurant_unique ON reviews (userId, restaurantId);
CREATE TABLE IF NOT EXISTS favorites (userId integer NOT NULL REFERENCES users(id) ON UPDATE cascade ON DELETE cascade, restaurantId text NOT NULL REFERENCES restaurants(id) ON UPDATE cascade ON DELETE cascade, createdAt integer DEFAULT (unixepoch()) NOT NULL, PRIMARY KEY(userId, restaurantId));
CREATE TABLE IF NOT EXISTS reservation_slot_capacity (restaurantId text NOT NULL REFERENCES restaurants(id) ON UPDATE cascade ON DELETE cascade, reservationDate text NOT NULL, reservationTime text NOT NULL, capacity integer DEFAULT 20 NOT NULL, bookedGuests integer DEFAULT 0 NOT NULL, updatedAt integer DEFAULT (unixepoch()) NOT NULL, PRIMARY KEY(restaurantId, reservationDate, reservationTime));
CREATE TABLE IF NOT EXISTS reservations (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, userId integer NOT NULL REFERENCES users(id) ON UPDATE cascade ON DELETE cascade, restaurantId text NOT NULL REFERENCES restaurants(id) ON UPDATE cascade ON DELETE restrict, reservationDate text NOT NULL, reservationTime text NOT NULL, guests integer NOT NULL, contactName text NOT NULL, email text NOT NULL, phone text, requests text, paymentMethod text DEFAULT 'in_store' NOT NULL, status text DEFAULT 'confirmed' NOT NULL, activeKey text, idempotencyKey text NOT NULL, createdAt integer DEFAULT (unixepoch()) NOT NULL, cancelledAt integer, updatedAt integer DEFAULT (unixepoch()) NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS reservations_activeKey_unique ON reservations (activeKey);
CREATE UNIQUE INDEX IF NOT EXISTS reservations_user_idempotency_unique ON reservations (userId, idempotencyKey);
`;

/**
 * SQLite is the completed local database (no MySQL server needed). On first
 * use this creates every table if missing and seeds the website catalog
 * (categories / restaurants / menu items) so reservations, favorites and
 * reviews work immediately after `npm run dev` with no manual db:push/seed.
 * Existing users/reservations are preserved; seeding is idempotent.
 */
async function initializeDatabase(client: ReturnType<typeof createClient>, db: NonNullable<typeof _db>) {
  await client.execute("PRAGMA foreign_keys = ON");
  await client.executeMultiple(CREATE_TABLES_SQL);
  const cols = await client.execute("PRAGMA table_info(users)");
  if (!cols.rows.some(r => r.name === "passwordHash")) {
    await client.execute("ALTER TABLE users ADD COLUMN passwordHash text");
  }
  const resCols = await client.execute("PRAGMA table_info(reservations)");
  if (!resCols.rows.some(r => r.name === "paymentMethod")) {
    await client.execute("ALTER TABLE reservations ADD COLUMN paymentMethod text DEFAULT 'in_store' NOT NULL");
  }
  for (const c of catalogCategories) {
    await db.insert(categories).values({ id: c.id, label: c.label, country: c.country, flag: c.flag, image: c.image, isDemo: true })
      .onConflictDoUpdate({ target: categories.id, set: { label: c.label, country: c.country, flag: c.flag, image: c.image, isDemo: true } });
  }
  for (const r of catalogRestaurants) {
    await db.insert(restaurants).values({
      id: r.id, categoryId: r.categoryId, name: r.name, cuisine: r.cuisine, image: r.image,
      imagesJson: JSON.stringify(r.images), priceMin: r.priceMin, priceMax: r.priceMax,
      atmosphere: r.atmosphere, dishesJson: JSON.stringify(r.dishes), isDemo: true,
    }).onConflictDoUpdate({ target: restaurants.id, set: {
      categoryId: r.categoryId, name: r.name, cuisine: r.cuisine, image: r.image,
      imagesJson: JSON.stringify(r.images), priceMin: r.priceMin, priceMax: r.priceMax,
      atmosphere: r.atmosphere, dishesJson: JSON.stringify(r.dishes), isDemo: true,
    }});
    for (const item of r.menu) {
      await db.insert(menuItems).values({
        id: item.id, restaurantId: r.id, name: item.name, section: item.section, price: item.price,
        image: item.image, descriptionKey: item.descriptionKey, dietaryVerified: false, isDemo: true,
      }).onConflictDoUpdate({ target: menuItems.id, set: {
        restaurantId: r.id, name: item.name, section: item.section, price: item.price,
        image: item.image, descriptionKey: item.descriptionKey, dietaryVerified: false, isDemo: true,
      }});
    }
  }
}

// Lazily create + initialize the SQLite database on first use.
export async function getDb() {
  if (!_db) {
    try {
      const dbPath = resolve(process.env.SQLITE_DB_PATH || "./data/tabenavi.db");
      mkdirSync(dirname(dbPath), { recursive: true });
      const client = createClient({ url: `file:${dbPath}` });
      _db = drizzle(client, { schema });
      _init = initializeDatabase(client, _db);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
      return null;
    }
  }
  try {
    await _init;
  } catch (error) {
    console.error("[Database] Initialization failed:", error);
    _db = null;
    _init = null;
    return null;
  }
  return _db;
}

/** Update only the real OAuth user's display name; authentication remains provider-managed. */
export async function updateUserProfileName(userId: number, name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(users).set({ name }).where(eq(users.id, userId));
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0];
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

    await db.insert(users).values(values).onConflictDoUpdate({ target: users.openId, set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  primaryKey,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** Core tabenavi OAuth identity table. This existing table is intentionally preserved. */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  /** tabenavi OAuth identifier returned by the OAuth callback. */
  openId: text("openId").notNull().unique(),
  name: text("name"),
  email: text("email"),
  /** Scrypt password hash for local email/password accounts; null for OAuth users. */
  passwordHash: text("passwordHash"),
  loginMethod: text("loginMethod"),
  role: text("role", { enum: ["user", "admin"] }).default("user").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  lastSignedIn: integer("lastSignedIn", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
}, table => [uniqueIndex("users_email_unique").on(table.email)]);

/** Canonical, explicitly demo cuisine categories seeded from shared/catalog.ts. */
export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  country: text("country").notNull(),
  flag: text("flag").notNull(),
  image: text("image").notNull(),
  isDemo: integer("isDemo", { mode: "boolean" }).default(true).notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
});

/** Fictional, non-verified restaurant listings. Public responses use shared/catalog.ts. */
export const restaurants = sqliteTable(
  "restaurants",
  {
    id: text("id").primaryKey(),
    categoryId: text("categoryId")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict", onUpdate: "cascade" }),
    name: text("name").notNull(),
    cuisine: text("cuisine").notNull(),
    image: text("image").notNull(),
    imagesJson: text("imagesJson").notNull(),
    priceMin: integer("priceMin").notNull(),
    priceMax: integer("priceMax").notNull(),
    atmosphere: text("atmosphere").notNull(),
    dishesJson: text("dishesJson").notNull(),
    isDemo: integer("isDemo", { mode: "boolean" }).default(true).notNull(),
    createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
    updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  },
  table => [
    index("restaurants_category_idx").on(table.categoryId),
    index("restaurants_cuisine_idx").on(table.cuisine),
    index("restaurants_price_idx").on(table.priceMin, table.priceMax),
  ],
);

/** Illustrative menu entries. Dietary information is intentionally never stored as verified. */
export const menuItems = sqliteTable(
  "menu_items",
  {
    id: text("id").primaryKey(),
    restaurantId: text("restaurantId")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade", onUpdate: "cascade" }),
    name: text("name").notNull(),
    section: text("section").notNull(),
    price: integer("price").notNull(),
    image: text("image").notNull(),
    descriptionKey: text("descriptionKey").notNull(),
    dietaryVerified: integer("dietaryVerified", { mode: "boolean" }).default(false).notNull(),
    isDemo: integer("isDemo", { mode: "boolean" }).default(true).notNull(),
    createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
    updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  },
  table => [index("menu_items_restaurant_section_idx").on(table.restaurantId, table.section)],
);

/** A user may submit one moderated review per fictional restaurant. */
export const reviews = sqliteTable(
  "reviews",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
    restaurantId: text("restaurantId")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade", onUpdate: "cascade" }),
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .default("pending")
      .notNull(),
    createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
    updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  },
  table => [
    uniqueIndex("reviews_one_per_user_restaurant_unique").on(table.userId, table.restaurantId),
    index("reviews_restaurant_status_created_idx").on(table.restaurantId, table.status, table.createdAt),
    index("reviews_user_created_idx").on(table.userId, table.createdAt),
  ],
);

/** Private saved listings, represented by a composite primary key. */
export const favorites = sqliteTable(
  "favorites",
  {
    userId: integer("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
    restaurantId: text("restaurantId")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade", onUpdate: "cascade" }),
    createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  },
  table => [
    primaryKey({ columns: [table.userId, table.restaurantId], name: "favorites_user_restaurant_pk" }),
    index("favorites_restaurant_idx").on(table.restaurantId),
  ],
);

/**
 * One row per restaurant/JST date/demo time. It is initialized on booking and
 * row-locked before capacity is incremented or released.
 */
export const reservationSlotCapacity = sqliteTable(
  "reservation_slot_capacity",
  {
    restaurantId: text("restaurantId")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade", onUpdate: "cascade" }),
    reservationDate: text("reservationDate").notNull(),
    reservationTime: text("reservationTime").notNull(),
    capacity: integer("capacity").default(20).notNull(),
    bookedGuests: integer("bookedGuests").default(0).notNull(),
    updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  },
  table => [
    primaryKey({
      columns: [table.restaurantId, table.reservationDate, table.reservationTime],
      name: "reservation_slot_capacity_pk",
    }),
    index("reservation_slot_capacity_date_idx").on(table.reservationDate, table.reservationTime),
  ],
);

/** Private demo reservations. No booking is sent to a real restaurant. */
export const reservations = sqliteTable(
  "reservations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
    restaurantId: text("restaurantId")
      .notNull()
      .references(() => restaurants.id, { onDelete: "restrict", onUpdate: "cascade" }),
    reservationDate: text("reservationDate").notNull(),
    reservationTime: text("reservationTime").notNull(),
    guests: integer("guests").notNull(),
    contactName: text("contactName").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    requests: text("requests"),
    paymentMethod: text("paymentMethod").default("in_store").notNull(),
    status: text("status", { enum: ["confirmed", "cancelled"] })
      .default("confirmed")
      .notNull(),
    /** Non-null only while confirmed, so MySQL can enforce one active slot per user. */
    activeKey: text("activeKey").unique(),
    idempotencyKey: text("idempotencyKey").notNull(),
    createdAt: integer("createdAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
    cancelledAt: integer("cancelledAt", { mode: "timestamp" }),
    updatedAt: integer("updatedAt", { mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  },
  table => [
    uniqueIndex("reservations_user_idempotency_unique").on(table.userId, table.idempotencyKey),
    index("reservations_user_date_idx").on(table.userId, table.reservationDate, table.reservationTime),
    index("reservations_restaurant_slot_idx").on(table.restaurantId, table.reservationDate, table.reservationTime),
    index("reservations_status_idx").on(table.status),
  ],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Reservation = typeof reservations.$inferSelect;
export type Review = typeof reviews.$inferSelect;

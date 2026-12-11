import { relations } from "drizzle-orm";
import {
  categories,
  favorites,
  menuItems,
  reservations,
  reservationSlotCapacity,
  restaurants,
  reviews,
  users,
} from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  favorites: many(favorites),
  reviews: many(reviews),
  reservations: many(reservations),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  restaurants: many(restaurants),
}));

export const restaurantsRelations = relations(restaurants, ({ one, many }) => ({
  category: one(categories, {
    fields: [restaurants.categoryId],
    references: [categories.id],
  }),
  menuItems: many(menuItems),
  reviews: many(reviews),
  favorites: many(favorites),
  reservations: many(reservations),
  capacitySlots: many(reservationSlotCapacity),
}));

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [menuItems.restaurantId],
    references: [restaurants.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
  restaurant: one(restaurants, { fields: [reviews.restaurantId], references: [restaurants.id] }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  restaurant: one(restaurants, { fields: [favorites.restaurantId], references: [restaurants.id] }),
}));

export const reservationsRelations = relations(reservations, ({ one }) => ({
  user: one(users, { fields: [reservations.userId], references: [users.id] }),
  restaurant: one(restaurants, { fields: [reservations.restaurantId], references: [restaurants.id] }),
}));

export const reservationSlotCapacityRelations = relations(reservationSlotCapacity, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [reservationSlotCapacity.restaurantId],
    references: [restaurants.id],
  }),
}));

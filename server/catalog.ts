import { findRestaurant, restaurants, searchCatalog, type DemoRestaurant } from "@shared/catalog";

export type RestaurantSort = "recommended" | "priceLow" | "priceHigh" | "rating";

/** Rating sort intentionally preserves canonical order because ratings are unavailable. */
export function listCatalogRestaurants(input: {
  query?: string;
  category?: string;
  sort?: RestaurantSort;
  limit?: number;
  offset?: number;
}): DemoRestaurant[] {
  const sort = input.sort ?? "recommended";
  const values = [...searchCatalog(input.query, input.category)];
  if (sort === "priceLow") values.sort((a, b) => a.priceMin - b.priceMin || a.name.localeCompare(b.name));
  if (sort === "priceHigh") values.sort((a, b) => b.priceMax - a.priceMax || a.name.localeCompare(b.name));
  // `rating` has no real data to order on; maintaining catalog order is transparent and deterministic.
  const offset = input.offset ?? 0;
  const limit = input.limit ?? 25;
  return values.slice(offset, offset + limit);
}

export function requireCatalogRestaurant(id: string): DemoRestaurant {
  const restaurant = findRestaurant(id);
  if (!restaurant) throw new Error("RESTAURANT_NOT_FOUND");
  return restaurant;
}

export function catalogContext(): string {
  return JSON.stringify(restaurants.map(restaurant => ({
    id: restaurant.id,
    name: restaurant.name,
    category: restaurant.categoryId,
    cuisine: restaurant.cuisine,
    demoPriceRangeJPY: [restaurant.priceMin, restaurant.priceMax],
    demoAtmosphere: restaurant.atmosphere,
    dishes: restaurant.dishes,
    menu: restaurant.menu.map(item => ({ name: item.name, section: item.section, demoPriceJPY: item.price })),
    isDemo: true,
    verifiedLocation: null,
    verifiedHours: null,
    verifiedDietary: false,
    verifiedRatings: null,
  })));
}

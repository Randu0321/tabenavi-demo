import "dotenv/config";
import { categories as catalogCategories, restaurants as catalogRestaurants } from "../shared/catalog";
import { categories, menuItems, restaurants, reviews, users } from "../drizzle/schema";
import { getDb } from "../server/db";

async function seed(): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("SQLite database is unavailable");

  for (const category of catalogCategories) {
    await db.insert(categories).values({
      id: category.id,
      label: category.label,
      country: category.country,
      flag: category.flag,
      image: category.image,
      isDemo: true,
    }).onConflictDoUpdate({
      target: categories.id, set: { label: category.label, country: category.country, flag: category.flag, image: category.image, isDemo: true },
    });
  }

  for (const restaurant of catalogRestaurants) {
    await db.insert(restaurants).values({
      id: restaurant.id,
      categoryId: restaurant.categoryId,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      image: restaurant.image,
      imagesJson: JSON.stringify(restaurant.images),
      priceMin: restaurant.priceMin,
      priceMax: restaurant.priceMax,
      atmosphere: restaurant.atmosphere,
      dishesJson: JSON.stringify(restaurant.dishes),
      isDemo: true,
    }).onConflictDoUpdate({
      target: restaurants.id, set: {
        categoryId: restaurant.categoryId,
        name: restaurant.name,
        cuisine: restaurant.cuisine,
        image: restaurant.image,
        imagesJson: JSON.stringify(restaurant.images),
        priceMin: restaurant.priceMin,
        priceMax: restaurant.priceMax,
        atmosphere: restaurant.atmosphere,
        dishesJson: JSON.stringify(restaurant.dishes),
        isDemo: true,
      },
    });

    for (const item of restaurant.menu) {
      await db.insert(menuItems).values({
        id: item.id,
        restaurantId: restaurant.id,
        name: item.name,
        section: item.section,
        price: item.price,
        image: item.image,
        descriptionKey: item.descriptionKey,
        dietaryVerified: false,
        isDemo: true,
      }).onConflictDoUpdate({
        target: menuItems.id, set: {
          restaurantId: restaurant.id,
          name: item.name,
          section: item.section,
          price: item.price,
          image: item.image,
          descriptionKey: item.descriptionKey,
          dietaryVerified: false,
          isDemo: true,
        },
      });
    }
  }

  // Clearly labelled fictional demo reviews; real user reviews remain separate and moderated.
  const sampleReviews = [
    { rating: 5, body: "[DEMO REVIEW] Lovely atmosphere and a welcoming dining experience. The sample menu looks great." },
    { rating: 4, body: "[DEMO REVIEW] Nice selection of dishes and an inviting restaurant setting." },
    { rating: 5, body: "[DEMO REVIEW] The signature dishes sound delicious. A great example of this cuisine." },
    { rating: 4, body: "[DEMO REVIEW] Cozy ambience and interesting menu choices. Would explore more dishes." },
  ];
  for (let i = 0; i < sampleReviews.length; i++) {
    await db.insert(users).values({ openId: `demo-reviewer-${i+1}`, name: `Demo Reviewer ${i+1}`, loginMethod: "demo" })
      .onConflictDoNothing();
  }
  const demoUsers = await db.select({ id: users.id, openId: users.openId }).from(users);
  for (const restaurant of catalogRestaurants) {
    for (let i = 0; i < sampleReviews.length; i++) {
      const demoUser = demoUsers.find(u => u.openId === `demo-reviewer-${i+1}`);
      if (!demoUser) continue;
      await db.insert(reviews).values({ userId: demoUser.id, restaurantId: restaurant.id, ...sampleReviews[i], status: "approved" })
        .onConflictDoUpdate({ target: [reviews.userId, reviews.restaurantId], set: { ...sampleReviews[i], status: "approved" } });
    }
  }

  console.log(`Seeded ${catalogCategories.length} demo categories, ${catalogRestaurants.length} demo restaurants, and ${catalogRestaurants.reduce((total, restaurant) => total + restaurant.menu.length, 0)} demo menu items.`);
}

seed()
  .then(() => process.exit(0))
  .catch(error => {
    console.error("Seed failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  });

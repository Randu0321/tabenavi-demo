import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "../server/routers";
import { categories } from "../shared/catalog";
import assert from "node:assert/strict";
const origin = process.env.TEST_ORIGIN || "http://localhost:3000";
const client = createTRPCProxyClient<AppRouter>({
  links: [httpBatchLink({ url: origin + "/api/trpc", transformer: superjson })],
});
const all = await client.restaurants.list.query({ limit: 50 });
assert.equal(all.length, 25);
for (const c of categories) {
  const listings = await client.restaurants.list.query({
    category: c.id,
    limit: 50,
  });
  assert.equal(listings.length, 5);
  assert(
    listings.every(
      r =>
        r.isDemo &&
        r.categoryId === c.id &&
        r.rating === null &&
        r.location === null
    )
  );
}
const momo = await client.restaurants.list.query({ query: "momo", limit: 50 });
assert(momo.some(r => r.categoryId === "nepalese"));
const ordered = await client.restaurants.list.query({
  sort: "priceLow",
  limit: 50,
});
assert(ordered.every((r, i) => !i || r.priceMin >= ordered[i - 1].priceMin));
const detail = await client.restaurants.detail.query({ id: "sri-lankan-1" });
assert.equal(detail.menu.length, 6);
const reviews = await client.restaurants.reviews.query({
  restaurantId: detail.id,
});
assert.equal(reviews.length, 0);
const future = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
const availability = await client.reservations.availability.query({
  restaurantId: detail.id,
  date: future,
  guests: 2,
});
assert(availability.isDemo && availability.times.length > 0);
const identity = await client.auth.me.query();
assert.equal(identity, null);
await assert.rejects(
  client.favorites.list.query(),
  /login|log in|unauthorized/i
);
if (process.env.TEST_AI === "1") {
  const ai = await client.assistant.chat.mutate({
    locale: "en",
    messages: [
      {
        role: "user",
        content:
          "How do I make a demo reservation? Do these book a real restaurant?",
      },
    ],
  });
  assert(ai.reply.length > 20);
  console.log("AI response:", ai.reply);
  const rec = await client.assistant.recommend.mutate({
    cuisine: "nepalese",
    budget: 2000,
    guests: 2,
    locale: "ja",
  });
  assert(rec.restaurants.length > 0);
  assert(rec.restaurants.every(r => r.categoryId === "nepalese"));
  console.log("Localized recommendations:", rec.explanation.slice(0, 350));
}
console.log(
  "PASS: 25 listings, 5 × 5 collections, search, ordering, menu, honest reviews, database availability, and protected access. No database writes performed."
);

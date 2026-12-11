import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { findRestaurant, restaurants, type DemoRestaurant } from "@shared/catalog";
import { TRPCError } from "@trpc/server";
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { favorites, reviews, users } from "../drizzle/schema";
import { answerCatalogChat, explainRecommendations, type AssistantLocale } from "./ai";
import { listCatalogRestaurants } from "./catalog";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb, updateUserProfileName } from "./db";
import { sdk } from "./_core/sdk";
import { assertGuestCount, assertReservationDate, assertReservationDateTime } from "./lib/booking";
import { enforceSensitiveRateLimit } from "./lib/rateLimit";
import {
  availableReservationTimes,
  cancelDemoReservation,
  createDemoReservation,
  myDemoReservations,
} from "./reservations";

const localeSchema = z.enum(["en", "ja", "ne", "zh", "ko"]);
const restaurantIdSchema = z.string().trim().min(1).max(96);
const requestString = (maximum: number) => z.string().trim().max(maximum);

function databaseUnavailable(): never {
  throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable" });
}

function requireRestaurant(id: string): DemoRestaurant {
  const restaurant = findRestaurant(id);
  if (!restaurant) throw new TRPCError({ code: "NOT_FOUND", message: "Restaurant was not found" });
  return restaurant;
}

function sanitizeReviewBody(body: string): string {
  return body
    .normalize("NFKC")
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function localizedAtmosphere(value: string, locale: AssistantLocale): string {
  const labels: Record<string, Record<AssistantLocale, string>> = {
    cozy: { en: "cozy", ja: "くつろげる", ne: "आरामदायी", zh: "舒适", ko: "아늑함" },
    casual: { en: "casual", ja: "カジュアル", ne: "सहज", zh: "休闲", ko: "캐주얼" },
    lively: { en: "lively", ja: "にぎやか", ne: "जीवन्त", zh: "热闹", ko: "활기찬" },
    intimate: { en: "intimate", ja: "落ち着いた", ne: "आत्मीय", zh: "私密", ko: "아늑한" },
    family: { en: "family", ja: "家族向け", ne: "परिवारमैत्री", zh: "适合家庭", ko: "가족 친화적" },
  };
  return labels[value]?.[locale] ?? value;
}

function recommendationReason(restaurant: DemoRestaurant, input: { cuisine?: string; atmosphere?: string }, locale: AssistantLocale): string {
  const localeText: Record<AssistantLocale, {
    cuisine: (value: string) => string;
    included: string;
    price: (value: number) => string;
    atmosphere: (value: string) => string;
    caveat: string;
  }> = {
    en: {
      cuisine: value => `Matches the requested cuisine term “${value}” in the demo catalog.`,
      included: "Included from the canonical demo catalog.",
      price: value => `Demo menu prices start at ¥${value}.`,
      atmosphere: value => `Demo atmosphere: ${value}.`,
      caveat: "City, dietary requirements, ratings, and live availability are not verified.",
    },
    ja: {
      cuisine: value => `デモカタログ内の希望料理キーワード「${value}」に一致します。`,
      included: "正規のデモカタログから選ばれています。",
      price: value => `デモメニューの価格は¥${value}からです。`,
      atmosphere: value => `デモの雰囲気: ${value}。`,
      caveat: "都市、食事要件、評価、リアルタイムの空席状況は確認されていません。",
    },
    ne: {
      cuisine: value => `डेमो क्याटलगमा अनुरोध गरिएको भोजन शब्द “${value}” सँग मेल खान्छ।`,
      included: "क्यानोनिकल डेमो क्याटलगबाट समावेश गरिएको छ।",
      price: value => `डेमो मेनु मूल्य ¥${value} बाट सुरु हुन्छ।`,
      atmosphere: value => `डेमो वातावरण: ${value}।`,
      caveat: "सहर, आहारसम्बन्धी आवश्यकता, मूल्याङ्कन र प्रत्यक्ष उपलब्धता प्रमाणित छैनन्।",
    },
    zh: {
      cuisine: value => `与演示目录中请求的菜系关键词“${value}”匹配。`,
      included: "已从规范演示目录中选出。",
      price: value => `演示菜单价格 ¥${value} 起。`,
      atmosphere: value => `演示氛围：${value}。`,
      caveat: "城市、饮食需求、评分和实时空位均未经验证。",
    },
    ko: {
      cuisine: value => `데모 카탈로그의 요청한 요리 키워드 “${value}”와 일치합니다.`,
      included: "정식 데모 카탈로그에서 포함되었습니다.",
      price: value => `데모 메뉴 가격은 ¥${value}부터입니다.`,
      atmosphere: value => `데모 분위기: ${value}.`,
      caveat: "도시, 식단 요구, 평점 및 실시간 예약 가능 여부는 검증되지 않았습니다.",
    },
  };
  const text = localeText[locale];
  return [
    input.cuisine ? text.cuisine(input.cuisine) : text.included,
    text.price(restaurant.priceMin),
    text.atmosphere(localizedAtmosphere(restaurant.atmosphere, locale)),
    text.caveat,
  ].join(" ");
}

const restaurantListInput = z.object({
  query: requestString(120).optional(),
  category: requestString(64).optional(),
  sort: z.enum(["recommended", "priceLow", "priceHigh", "rating"]).optional(),
  limit: z.number().int().min(1).max(50).optional(),
  offset: z.number().int().min(0).max(500).optional(),
}).optional();

const reviewSort = z.enum(["newest", "highest", "lowest"]).default("newest");
const scrypt = promisify(scryptCallback) as (password: string, salt: string, keylen: number) => Promise<Buffer>;
const publicUser = (user: typeof users.$inferSelect) => ({
  id: user.id, openId: user.openId, name: user.name, email: user.email,
  loginMethod: user.loginMethod, role: user.role, createdAt: user.createdAt,
  updatedAt: user.updatedAt, lastSignedIn: user.lastSignedIn,
});
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${derived.toString("hex")}`;
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) return false;
  const derived = await scrypt(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}
function setLocalSession(ctx: { req: import("express").Request; res: import("express").Response }, token: string) {
  ctx.res.cookie(COOKIE_NAME, token, { ...getSessionCookieOptions(ctx.req), maxAge: ONE_YEAR_MS });
}

export const appRouter = router({
  // All app APIs remain under /api/trpc; OAuth itself is registered separately.
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user ? publicUser(ctx.user) : null),
    register: publicProcedure.input(z.object({
      name: z.string().trim().min(1).max(100),
      email: z.string().trim().email().max(320),
      password: z.string().min(8).max(128),
    })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "auth.register", {
      limit: 10,
  windowMs: 15 * 60 * 1000,
});
      const db = await getDb();
      if (!db) databaseUnavailable();
      const email = input.email.toLowerCase();
      const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (existing.length) throw new TRPCError({ code: "CONFLICT", message: "An account with this email already exists." });
      const openId = `local_${randomUUID().replaceAll("-", "")}`;
      const passwordHash = await hashPassword(input.password);
      try {
        await db.insert(users).values({
          openId, name: input.name, email, passwordHash, loginMethod: "email", lastSignedIn: new Date(),
        });
      } catch (error) {
        const code = typeof error === "object" && error && "code" in error ? (error as { code?: string }).code : "";
        if (code === "ER_DUP_ENTRY" || code?.startsWith("SQLITE_CONSTRAINT")) {
          throw new TRPCError({ code: "CONFLICT", message: "An account with this email already exists." });
        }
        throw error;
      }
      const created = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
      const user = created[0];
      if (!user) databaseUnavailable();
      const token = await sdk.createSessionToken(openId, { name: input.name, expiresInMs: ONE_YEAR_MS });
      setLocalSession(ctx, token);
      return publicUser(user);
    }),
    login: publicProcedure.input(z.object({
      email: z.string().trim().email().max(320),
      password: z.string().min(1).max(128),
    })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "auth.login", {
        limit: 10,
        windowMs: 15 * 60 * 1000,
      });
      const db = await getDb();
      if (!db) databaseUnavailable();
      const email = input.email.toLowerCase();
      const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
      const user = rows[0];
      if (!user?.passwordHash || !(await verifyPassword(input.password, user.passwordHash))) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Email or password is incorrect." });
      }
      const lastSignedIn = new Date();
      await db.update(users).set({ lastSignedIn }).where(eq(users.id, user.id));
      const token = await sdk.createSessionToken(user.openId, { name: user.name || "", expiresInMs: ONE_YEAR_MS });
      setLocalSession(ctx, token);
      return publicUser({ ...user, lastSignedIn });
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    profile: protectedProcedure.input(z.object({ name: z.string().trim().min(1).max(100) })).mutation(async ({ ctx, input }) => {
      const user = await updateUserProfileName(ctx.user.id, input.name);
      if (!user) databaseUnavailable();
      return publicUser(user);
    }),
  }),

  restaurants: router({
    list: publicProcedure.input(restaurantListInput).query(({ input }) => listCatalogRestaurants(input ?? {})),
    detail: publicProcedure.input(z.object({ id: restaurantIdSchema })).query(({ input }) => requireRestaurant(input.id)),
    reviews: publicProcedure.input(z.object({
      restaurantId: restaurantIdSchema,
      sort: reviewSort.optional(),
      rating: z.number().int().min(1).max(5).optional(),
    })).query(async ({ input }) => {
      requireRestaurant(input.restaurantId);
      const db = await getDb();
      if (!db) databaseUnavailable();
      const conditions = [eq(reviews.restaurantId, input.restaurantId), eq(reviews.status, "approved")];
      if (input.rating) conditions.push(eq(reviews.rating, input.rating));
      const ordering = input.sort === "highest" ? [desc(reviews.rating), desc(reviews.createdAt)]
        : input.sort === "lowest" ? [asc(reviews.rating), desc(reviews.createdAt)]
          : [desc(reviews.createdAt)];
      const rows = await db.select({
        id: reviews.id,
        rating: reviews.rating,
        body: reviews.body,
        reviewerName: users.name,
        createdAt: reviews.createdAt,
      }).from(reviews).innerJoin(users, eq(reviews.userId, users.id)).where(and(...conditions)).orderBy(...ordering);
      // The user identity is deliberately not public; only real approved content is returned.
      return rows;
    }),
    review: protectedProcedure.input(z.object({
      restaurantId: restaurantIdSchema,
      rating: z.number().int().min(1).max(5),
      body: z.string().min(1).max(2400),
    })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "reviews.create", { limit: 8, windowMs: 60 * 60 * 1000 });
      requireRestaurant(input.restaurantId);
      const body = sanitizeReviewBody(input.body);
      if (body.length < 10 || body.length > 2000) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Review text must be 10 to 2000 characters after sanitization" });
      }
      const db = await getDb();
      if (!db) databaseUnavailable();
      try {
        const inserted = await db.insert(reviews).values({
          userId: ctx.user.id,
          restaurantId: input.restaurantId,
          rating: input.rating,
          body,
          status: "approved",
        }).returning({ id: reviews.id });
        return { id: inserted[0]?.id, restaurantId: input.restaurantId, rating: input.rating, body, status: "approved" as const };
      } catch (error) {
        const code = typeof error === "object" && error && "code" in error ? (error as { code?: string }).code : "";
        if (code === "ER_DUP_ENTRY" || code?.startsWith("SQLITE_CONSTRAINT")) {
          throw new TRPCError({ code: "CONFLICT", message: "You have already submitted a review for this restaurant" });
        }
        throw error;
      }
    }),
    myReviews: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) databaseUnavailable();
      const rows = await db.select({
        id: reviews.id,
        restaurantId: reviews.restaurantId,
        rating: reviews.rating,
        body: reviews.body,
        status: reviews.status,
        createdAt: reviews.createdAt,
      }).from(reviews).where(eq(reviews.userId, ctx.user.id)).orderBy(desc(reviews.createdAt));
      return rows.map(review => ({ ...review, restaurantName: requireRestaurant(review.restaurantId).name }));
    }),
  }),

  favorites: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) databaseUnavailable();
      const saved = await db.select({ restaurantId: favorites.restaurantId }).from(favorites)
        .where(eq(favorites.userId, ctx.user.id)).orderBy(desc(favorites.createdAt));
      return saved.map(item => findRestaurant(item.restaurantId)).filter((item): item is DemoRestaurant => Boolean(item));
    }),
    toggle: protectedProcedure.input(z.object({ restaurantId: restaurantIdSchema })).mutation(async ({ ctx, input }) => {
      requireRestaurant(input.restaurantId);
      const db = await getDb();
      if (!db) databaseUnavailable();
      const existing = await db.select({ restaurantId: favorites.restaurantId }).from(favorites).where(and(
        eq(favorites.userId, ctx.user.id),
        eq(favorites.restaurantId, input.restaurantId),
      )).limit(1);
      if (existing[0]) {
        await db.delete(favorites).where(and(eq(favorites.userId, ctx.user.id), eq(favorites.restaurantId, input.restaurantId)));
        return { saved: false };
      }
      try {
        await db.insert(favorites).values({ userId: ctx.user.id, restaurantId: input.restaurantId });
      } catch (error) {
        const code = typeof error === "object" && error && "code" in error ? (error as { code?: string }).code : "";
        if (code === "ER_DUP_ENTRY" || code?.startsWith("SQLITE_CONSTRAINT")) {
          return { saved: true };
        }
        throw error;
      }
      return { saved: true };
    }),
  }),

  reservations: router({
    availability: publicProcedure.input(z.object({
      restaurantId: restaurantIdSchema,
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      guests: z.number().int().min(1).max(12),
    })).query(async ({ input }) => {
      requireRestaurant(input.restaurantId);
      assertGuestCount(input.guests);
      // A time is not selected yet, but the date must still be a valid future booking day.
      assertReservationDate(input.date);
      return { times: await availableReservationTimes(input.restaurantId, input.date, input.guests), isDemo: true as const };
    }),
    create: protectedProcedure.input(z.object({
      restaurantId: restaurantIdSchema,
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z.string().regex(/^\d{2}:\d{2}$/),
      guests: z.number().int().min(1).max(12),
      name: z.string().trim().min(1).max(191),
      email: z.string().trim().email().max(320),
      phone: z.string().trim().max(64).optional(),
      requests: z.string().trim().max(2000).optional(),
      paymentMethod: z.enum(["in_store","card","qr_paypay","qr_dbarai","qr_aupay","qr_rakuten"]).default("in_store"),
      idempotencyKey: z.string().trim().min(12).max(128).regex(/^[A-Za-z0-9_-]+$/),
    })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "reservations.create", { limit: 12, windowMs: 60 * 60 * 1000 });
      requireRestaurant(input.restaurantId);
      assertGuestCount(input.guests);
      assertReservationDateTime(input.date, input.time);
      return createDemoReservation(ctx.user.id, input);
    }),
    mine: protectedProcedure.query(({ ctx }) => myDemoReservations(ctx.user.id)),
    cancel: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "reservations.cancel", { limit: 20, windowMs: 60 * 60 * 1000 });
      return cancelDemoReservation(ctx.user.id, input.id);
    }),
  }),

  assistant: router({
    chat: publicProcedure.input(z.object({
      messages: z.array(z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1000),
      })).min(1).max(12),
      locale: localeSchema,
    })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "assistant.chat", { limit: 20, windowMs: 60 * 60 * 1000 });
      return { reply: await answerCatalogChat(input.messages, input.locale) };
    }),
    recommend: publicProcedure.input(z.object({
      cuisine: requestString(80).optional(),
      city: requestString(80).optional(),
      budget: z.number().int().min(0).max(500_000),
      dietary: requestString(80).optional(),
      atmosphere: requestString(64).optional(),
      guests: z.number().int().min(1).max(12),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
      locale: localeSchema,
    })).mutation(async ({ ctx, input }) => {
      enforceSensitiveRateLimit(ctx, "assistant.recommend", { limit: 12, windowMs: 60 * 60 * 1000 });
      const cuisine = input.cuisine?.toLocaleLowerCase();
      const atmosphere = input.atmosphere?.toLocaleLowerCase();
      const cuisineMatches = (restaurant: DemoRestaurant) => !cuisine || [restaurant.cuisine, restaurant.categoryId, restaurant.categoryKey]
        .some(value => value.toLocaleLowerCase().includes(cuisine));
      let matched = restaurants.filter(restaurant =>
        cuisineMatches(restaurant)
        && restaurant.priceMin <= input.budget
        && (!atmosphere || restaurant.atmosphere.toLocaleLowerCase() === atmosphere)
      ).slice(0, 8);
      // Always answer from the website catalog: if the exact budget/atmosphere
      // combination has no match, show the closest (lowest demo price) places
      // in the requested cuisine instead of an empty result.
      if (!matched.length) {
        matched = restaurants.filter(cuisineMatches)
          .sort((a, b) => a.priceMin - b.priceMin).slice(0, 3);
      }
      const reasons = Object.fromEntries(matched.map(restaurant => [
        restaurant.id,
        recommendationReason(restaurant, input, input.locale),
      ]));
      const explanation = await explainRecommendations(input, matched.map(restaurant => restaurant.name), input.locale as AssistantLocale);
      return { restaurants: matched, explanation, reasons };
    }),
  }),
});

export type AppRouter = typeof appRouter;

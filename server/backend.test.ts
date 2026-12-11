import { TRPCError } from "@trpc/server";
import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import {
  availableDemoTimes,
  assertReservationOwner,
  canBookSlot,
  reservationDateTimeError,
} from "./lib/booking";
import { MemoryRateLimiter, clientIp } from "./lib/rateLimit";
import type { TrpcContext } from "./_core/context";

function anonymousContext(): TrpcContext {
  return {
    user: null,
    req: {
      headers: {},
      ip: "127.0.0.1",
      socket: { remoteAddress: "127.0.0.1" },
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("reservation date and capacity guards", () => {
  const japanMorning = new Date("2026-01-10T00:00:00.000Z"); // 09:00 JST
  const japanAfternoon = new Date("2026-01-10T04:00:00.000Z"); // 13:00 JST

  it("rejects elapsed, invalid, and out-of-horizon Japan bookings", () => {
    expect(
      reservationDateTimeError("2026-01-10", "11:30", japanAfternoon)
    ).toContain("future");
    expect(
      reservationDateTimeError("2026-02-30", "11:30", japanMorning)
    ).toContain("real YYYY-MM-DD");
    expect(
      reservationDateTimeError("2026-04-11", "11:30", japanMorning)
    ).toContain("next 90 days");
  });

  it("accepts a future JST slot and never overbooks a 20-guest demo capacity", () => {
    expect(
      reservationDateTimeError("2026-01-10", "11:30", japanMorning)
    ).toBeNull();
    expect(canBookSlot(14, 6)).toBe(true);
    expect(canBookSlot(14, 7)).toBe(false);
    expect(
      availableDemoTimes(
        new Map([
          ["11:30", 20],
          ["12:30", 15],
        ]),
        5
      )
    ).not.toContain("11:30");
    expect(
      availableDemoTimes(
        new Map([
          ["11:30", 20],
          ["12:30", 15],
        ]),
        5
      )
    ).toContain("12:30");
  });
});

describe("memory sensitive-operation limiter", () => {
  it("limits within the window then permits a new window", () => {
    const limiter = new MemoryRateLimiter();
    expect(limiter.check("u:1", { limit: 2, windowMs: 1000 }, 1)).toBe(true);
    expect(limiter.check("u:1", { limit: 2, windowMs: 1000 }, 2)).toBe(true);
    expect(limiter.check("u:1", { limit: 2, windowMs: 1000 }, 3)).toBe(false);
    expect(limiter.check("u:1", { limit: 2, windowMs: 1000 }, 1001)).toBe(true);
  });
});

describe("authentication and ownership gates", () => {
  it("does not reach the database for unauthenticated private procedures", async () => {
    const caller = appRouter.createCaller(anonymousContext());
    await expect(caller.favorites.list()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(caller.reservations.mine()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(
      caller.restaurants.review({
        restaurantId: "sri-lankan-1",
        rating: 5,
        body: "A real person wrote this review.",
      })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("does not permit another user to cancel a private reservation", () => {
    expect(() => assertReservationOwner(7, 8)).toThrow(TRPCError);
    try {
      assertReservationOwner(7, 8);
    } catch (error) {
      expect(error).toMatchObject({ code: "FORBIDDEN" });
    }
    expect(() => assertReservationOwner(7, 7)).not.toThrow();
  });
});

describe("rate-limit proxy identity", () => {
  it("ignores spoofed forwarding headers", () => {
    const limiter = new MemoryRateLimiter();
    for (let i = 0; i < 21; i++) {
      const ctx = anonymousContext();
      ctx.req.headers["x-forwarded-for"] = "203.0.113." + i;
      expect(clientIp(ctx)).toBe("127.0.0.1");
      expect(
        limiter.check(clientIp(ctx), { limit: 20, windowMs: 3600000 }, i)
      ).toBe(i < 20);
    }
  });
});

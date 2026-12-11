import { describe, it, expect } from "vitest";
import { decisionFromPayload, localCatalogDecision } from "./ai";
function response(value: unknown) {
  return { choices: [{ message: { content: JSON.stringify(value) } }] };
}
describe("AI factual output boundary", () => {
  it("accepts only a validated intent and canonical entities", () => {
    expect(
      decisionFromPayload(
        response({ intent: "menu", restaurantIds: ["nepalese-1"] })
      )
    ).toEqual({ intent: "menu", restaurantIds: ["nepalese-1"] });
  });
  it("rejects invented restaurant IDs", () => {
    expect(() =>
      decisionFromPayload(
        response({ intent: "discover", restaurantIds: ["invented-business"] })
      )
    ).toThrow();
  });
  it("rejects additional model-generated prices or factual prose", () => {
    expect(() =>
      decisionFromPayload(
        response({
          intent: "discover",
          restaurantIds: ["nepalese-1"],
          price: 1,
          address: "Invented address",
        })
      )
    ).toThrow();
  });
  it("rejects unsupported intent, free-form text, and provider errors", () => {
    expect(() =>
      decisionFromPayload(
        response({ intent: "realBooking", restaurantIds: [] })
      )
    ).toThrow();
    expect(() =>
      decisionFromPayload({
        choices: [{ message: { content: "A fabricated rating is 4.9" } }],
      })
    ).toThrow();
    expect(() =>
      decisionFromPayload({ error: { message: "provider error" } })
    ).toThrow();
  });
});

describe("local catalog fallback (no AI provider configured)", () => {
  it("finds Nepalese momo restaurants from the website catalog", () => {
    const d = localCatalogDecision([{ role: "user", content: "Help me find Nepalese momo" }]);
    expect(d.intent).toBe("discover");
    expect(d.restaurantIds.length).toBeGreaterThan(0);
    expect(d.restaurantIds.every(id => id.startsWith("nepalese-"))).toBe(true);
  });
  it("routes reservation and dietary questions without inventing restaurants", () => {
    expect(localCatalogDecision([{ role: "user", content: "How do I make a reservation?" }]).intent).toBe("reservations");
    expect(localCatalogDecision([{ role: "user", content: "Are dietary options verified?" }]).intent).toBe("dietary");
  });
  it("only returns canonical catalog ids", () => {
    const d = localCatalogDecision([{ role: "user", content: "cheap Sri Lankan curry under 1500 yen" }]);
    expect(d.restaurantIds.every(id => id.startsWith("sri-lankan-"))).toBe(true);
  });
});

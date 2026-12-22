import { describe, expect, it } from "vitest";
import { demoPastOrders, fulfillmentDescription, orderAmounts } from "@/lib/order-history";

describe("Order history", () => {
  it("includes item quantities and every fee in the total", () => {
    const order = demoPastOrders[0]!;
    expect(orderAmounts({ ...order, items: [{ name: "Jelo", quantity: 2, priceCents: 950 }], fees: [{ label: "Dostava", cents: 190 }, { label: "Usluga", cents: 50 }] })).toEqual({ itemsCents: 1900, feesCents: 240, totalCents: 2140 });
  });
  it("shows both addresses for delivery", () => {
    expect(fulfillmentDescription(demoPastOrders[0]!)).toBe("Vlaška 28, Zagreb → Ilica 1, Zagreb");
  });
  it("shows only the pickup label for pickup", () => {
    expect(fulfillmentDescription(demoPastOrders[1]!)).toBe("Prikup u restoranu");
  });
});
import { isActiveOrder, toPastOrder, ACTIVE_WINDOW_MS } from "@/lib/orders";

describe("Stored orders", () => {
  const created = "2026-12-22T14:00:00.000Z";
  const now = Date.parse(created);
  it("keeps a confirmed order in progress, then moves it to history", () => {
    expect(isActiveOrder("received", created, now + 60_000)).toBe(true);
    expect(isActiveOrder("received", created, now + ACTIVE_WINDOW_MS)).toBe(false);
    expect(isActiveOrder("completed", created, now + 60_000)).toBe(false);
  });
  it("shows an uncharged demo order as not charged, with pickup only", () => {
    const past = toPastOrder({ id: "1", code: "PK-ABC123", restaurantId: "pizzeria-mondo", restaurant: "Pizzeria Mondo", restaurantAddress: "Ilica 42, Zagreb", createdAt: created,
      items: [{ name: "Margherita", addons: ["Chilli ulje"], quantity: 2, unitCents: 1000 }], subtotalCents: 2000, deliveryCents: 0, totalCents: 2000,
      mode: "pickup", deliveryAddress: null, payment: "Kartica završava na 4242", charged: false, status: "received", isDemo: true, active: false }, "hr");
    expect(past.payment).toBe("Kartica završava na 4242 · probna narudžba, nije naplaćeno");
    expect(orderAmounts(past).totalCents).toBe(2000);
    expect(fulfillmentDescription(past)).toBe("Prikup u restoranu");
  });
});

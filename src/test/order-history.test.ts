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
import { describe, expect, it } from "vitest";
import { addToCart, cartDetails, changeQuantity, emptyCart, orderTotals, parseCart } from "@/lib/cart";

describe("Cart", () => {
  it("merges the same dish with the same extras and prices it from the menu", () => {
    let cart = addToCart(emptyCart, "pizzeria-mondo", "margherita", ["mozzarella"], 1);
    cart = addToCart(cart, "pizzeria-mondo", "margherita", ["mozzarella"], 2);
    cart = addToCart(cart, "pizzeria-mondo", "tiramisu", [], 1);
    const details = cartDetails(cart)!;
    expect(details.lines).toHaveLength(2);
    expect(details.count).toBe(4);
    expect(details.subtotalCents).toBe(3 * (950 + 150) + 480);
  });
  it("starts a new cart when a dish comes from another restaurant", () => {
    const cart = addToCart(addToCart(emptyCart, "pizzeria-mondo", "margherita", [], 1), "burger-bb", "classic-smash", [], 1);
    expect(cart.restaurantId).toBe("burger-bb");
    expect(cart.lines.map((line) => line.itemId)).toEqual(["classic-smash"]);
  });
  it("removes a dish when its quantity reaches zero", () => {
    const cart = addToCart(emptyCart, "pizzeria-mondo", "margherita", [], 1);
    expect(changeQuantity(cart, cart.lines[0]!.key, -1)).toEqual(emptyCart);
  });
  it("keeps pickup free and adds the restaurant's fee only for delivery", () => {
    const details = cartDetails(addToCart(emptyCart, "pizzeria-mondo", "margherita", [], 1))!;
    expect(orderTotals(details, "pickup")).toEqual({ mode: "pickup", deliveryCents: 0, totalCents: 950 });
    expect(orderTotals(details, "delivery")).toEqual({ mode: "delivery", deliveryCents: 250, totalCents: 1200 });
  });
  it("falls back to pickup when the restaurant does not deliver", () => {
    const details = cartDetails(addToCart(emptyCart, "pizzeria-mondo", "margherita", [], 1))!;
    const pickupOnly = { ...details, restaurant: { ...details.restaurant, delivery: false } };
    expect(orderTotals(pickupOnly, "delivery")).toEqual({ mode: "pickup", deliveryCents: 0, totalCents: 950 });
  });
  it("ignores a stored cart that is not valid", () => {
    expect(parseCart({ restaurantId: "pizzeria-mondo", lines: [{ key: "x", itemId: "margherita", addonIds: [], quantity: 999 }] })).toEqual(emptyCart);
  });
});

import { z } from "zod";
import { getRestaurant, type MenuAddon, type MenuItem, type Restaurant } from "@/lib/demo-data";

export type CartLine = { key: string; itemId: string; addonIds: string[]; quantity: number };
export type Cart = { restaurantId: string; lines: CartLine[] };
export type OrderMode = "pickup" | "delivery";

export const emptyCart: Cart = { restaurantId: "", lines: [] };
export const MAX_LINE_QUANTITY = 20;

const cartSchema = z.object({
  restaurantId: z.string().max(80),
  lines: z.array(z.object({ key: z.string().max(300), itemId: z.string().max(80), addonIds: z.array(z.string().max(80)).max(20), quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY) })).max(50),
});

export function parseCart(raw: unknown): Cart {
  const parsed = cartSchema.safeParse(raw);
  return parsed.success ? parsed.data : emptyCart;
}

// A cart holds dishes from one restaurant: adding from another one starts a new cart.
export function addToCart(cart: Cart, restaurantId: string, itemId: string, addonIds: string[], quantity: number): Cart {
  const sorted = [...addonIds].sort();
  const key = `${itemId}:${sorted.join("|")}`;
  const lines = cart.restaurantId === restaurantId ? cart.lines : [];
  const existing = lines.find((line) => line.key === key);
  const next = Math.min(MAX_LINE_QUANTITY, (existing?.quantity ?? 0) + Math.max(1, quantity));
  return {
    restaurantId,
    lines: existing
      ? lines.map((line) => (line.key === key ? { ...line, quantity: next } : line))
      : [...lines, { key, itemId, addonIds: sorted, quantity: next }],
  };
}

export function changeQuantity(cart: Cart, key: string, delta: number): Cart {
  const lines = cart.lines
    .map((line) => (line.key === key ? { ...line, quantity: Math.min(MAX_LINE_QUANTITY, line.quantity + delta) } : line))
    .filter((line) => line.quantity > 0);
  return lines.length ? { ...cart, lines } : emptyCart;
}

export type CartDetailLine = { key: string; item: MenuItem; addons: MenuAddon[]; quantity: number; totalCents: number };
export type CartDetails = { restaurant: Restaurant; lines: CartDetailLine[]; count: number; subtotalCents: number };

const cents = (price: number) => Math.round(price * 100);

// Prices always come from the menu, never from what the browser stored.
export function cartDetails(cart: Cart): CartDetails | null {
  const restaurant = getRestaurant(cart.restaurantId);
  if (!restaurant) return null;
  const lines = cart.lines.flatMap((line): CartDetailLine[] => {
    const item = restaurant.menu.find((entry) => entry.id === line.itemId);
    if (!item) return [];
    const addons = item.addons.filter((addon) => line.addonIds.includes(addon.id));
    const unitCents = cents(item.price) + addons.reduce((sum, addon) => sum + cents(addon.price), 0);
    return [{ key: line.key, item, addons, quantity: line.quantity, totalCents: unitCents * line.quantity }];
  });
  if (!lines.length) return null;
  return {
    restaurant,
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotalCents: lines.reduce((sum, line) => sum + line.totalCents, 0),
  };
}

// Pickup is free; delivery adds the restaurant's own fee and exists only where the restaurant delivers.
export function orderTotals(details: CartDetails, mode: OrderMode) {
  const delivery = mode === "delivery" && details.restaurant.delivery;
  const deliveryCents = delivery ? cents(details.restaurant.deliveryFee) : 0;
  return { mode: delivery ? ("delivery" as const) : ("pickup" as const), deliveryCents, totalCents: details.subtotalCents + deliveryCents };
}

export function productCountLabel(count: number, language: string) {
  if (language === "en") return count === 1 ? "product from" : "products from";
  return count % 10 === 1 && count % 100 !== 11 ? "proizvod iz" : "proizvoda iz";
}

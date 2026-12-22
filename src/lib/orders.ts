import { z } from "zod";
import type { PastOrder } from "@/lib/order-history";

export const orderItemsSchema = z.array(z.object({ name: z.string(), addons: z.array(z.string()), quantity: z.number().int().positive(), unitCents: z.number().int().nonnegative() }));

export type StoredOrder = {
  id: string; code: string; restaurantId: string; restaurant: string; restaurantAddress: string; createdAt: string;
  items: z.infer<typeof orderItemsSchema>; subtotalCents: number; deliveryCents: number; totalCents: number;
  mode: "pickup" | "delivery"; deliveryAddress: string | null; payment: string; charged: boolean; status: string; isDemo: boolean; active: boolean;
};

// A demo order is never prepared, so it stays "in progress" for two hours and then moves to history.
export const ACTIVE_WINDOW_MS = 2 * 60 * 60 * 1000;
export function isActiveOrder(status: string, createdAt: string, now: number) {
  return ["received", "preparing", "ready"].includes(status) && now - Date.parse(createdAt) < ACTIVE_WINDOW_MS;
}

export function orderDate(createdAt: string, language: string) {
  return new Date(createdAt).toLocaleString(language === "en" ? "en-GB" : "hr-HR", { dateStyle: "long", timeStyle: "short" });
}

export function orderPaymentText(order: Pick<StoredOrder, "payment" | "charged" | "isDemo">, language: string) {
  if (!order.isDemo) return order.payment;
  const en = language === "en";
  return `${order.payment} · ${order.charged ? (en ? "test payment, no real money" : "testno plaćanje, bez stvarnog novca") : en ? "demo order, not charged" : "probna narudžba, nije naplaćeno"}`;
}

export function toPastOrder(order: StoredOrder, language: string): PastOrder {
  return {
    id: order.code, restaurantId: order.restaurantId, restaurant: order.restaurant, date: orderDate(order.createdAt, language),
    payment: orderPaymentText(order, language),
    items: order.items.map((item) => ({ name: item.addons.length ? `${item.name} (${item.addons.join(", ")})` : item.name, quantity: item.quantity, priceCents: item.unitCents })),
    fees: order.mode === "delivery" ? [{ label: "Naknada za dostavu", cents: order.deliveryCents }] : [],
    fulfillment: order.mode === "delivery" ? { type: "delivery", from: order.restaurantAddress, to: order.deliveryAddress ?? "" } : { type: "pickup" },
    ...(order.isDemo && { statusLabel: "Probna narudžba", totalLabel: "Ukupno" }),
  };
}

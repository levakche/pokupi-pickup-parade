export type PastOrder = {
  id: string;
  restaurantId: string;
  restaurant: string;
  date: string;
  payment: string;
  items: { name: string; quantity: number; priceCents: number }[];
  fees: { label: string; cents: number }[];
  fulfillment: { type: "pickup" } | { type: "delivery"; from: string; to: string };
  statusLabel?: string;
  totalLabel?: string;
};

// Illustrative orders only, not a customer's transaction history.
export const demoPastOrders: PastOrder[] = [
  {
    id: "PK-2406", restaurantId: "zelena-zdjelica", restaurant: "Zelena zdjelica",
    date: "12. prosinca 2026. · 12:40", payment: "Kartica (probni primjer)",
    items: [{ name: "Bowl s piletinom", quantity: 1, priceCents: 1090 }, { name: "Vegetarijanski bowl", quantity: 1, priceCents: 890 }],
    fees: [{ label: "Naknada za dostavu", cents: 190 }, { label: "Naknada za uslugu", cents: 0 }],
    fulfillment: { type: "delivery", from: "Vlaška 28, Zagreb", to: "Ilica 1, Zagreb" },
  },
  {
    id: "PK-2382", restaurantId: "pizzeria-mondo", restaurant: "Pizzeria Mondo",
    date: "10. prosinca 2026. · 18:30", payment: "Apple Pay (probni primjer)",
    items: [{ name: "Margherita", quantity: 1, priceCents: 950 }, { name: "Tiramisu", quantity: 1, priceCents: 480 }],
    fees: [{ label: "Naknada za uslugu", cents: 0 }], fulfillment: { type: "pickup" },
  },
];

export function orderAmounts(order: PastOrder) {
  const itemsCents = order.items.reduce((sum, item) => sum + item.quantity * item.priceCents, 0);
  const feesCents = order.fees.reduce((sum, fee) => sum + fee.cents, 0);
  return { itemsCents, feesCents, totalCents: itemsCents + feesCents };
}

export function fulfillmentDescription(order: PastOrder) {
  return order.fulfillment.type === "pickup"
    ? "Prikup u restoranu"
    : `${order.fulfillment.from} → ${order.fulfillment.to}`;
}
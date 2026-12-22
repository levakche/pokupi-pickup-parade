import { periodEnd } from "./payouts";

// Both halves of the running month plus every period already recorded for the restaurant, newest first.
export function exportPeriods(current: string, recorded: string[]) {
  const month = current.slice(0, 8);
  return [...new Set([`${month}01`, `${month}16`, ...recorded])].sort().reverse();
}

// The Excel sheet for one restaurant and one period: per order only its code and the amount left after commission, in euros.
export function payoutSheetRows(orders: { code: string; subtotalCents: number }[], rate: number): [string, string | number][] {
  const net = orders.map((order) => order.subtotalCents - Math.round(order.subtotalCents * rate));
  return [
    ["Kod narudžbe", "Iznos za isplatu (€)"],
    ...orders.map((order, index): [string, number] => [order.code, (net[index] ?? 0) / 100]),
    ["Ukupno", net.reduce((sum, cents) => sum + cents, 0) / 100],
  ];
}

export function payoutFileName(restaurantId: string, period: string) {
  return `pokupi-${restaurantId}-${period}-do-${periodEnd(period).slice(8)}.xlsx`;
}

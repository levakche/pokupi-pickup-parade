import { isPeriodClosed, payoutSummary, periodEnd, periodLabel } from "./payouts";

export type PayoutExport = { restaurant: string; address: string; period: string; orders: number; grossCents: number; paidAt: string | null };

// Both halves of the running month plus every period already recorded for the restaurant, newest first.
export function exportPeriods(current: string, recorded: string[]) {
  const month = current.slice(0, 8);
  return [...new Set([`${month}01`, `${month}16`, ...recorded])].sort().reverse();
}

// Rows of the Excel sheet for one restaurant and one payout period; amounts are numbers in euros.
export function payoutSheetRows(row: PayoutExport, now: Date): [string, string | number][] {
  const closed = isPeriodClosed(row.period, now);
  const summary = payoutSummary(row.grossCents, row.orders, closed);
  return [
    ["Restoran", row.restaurant],
    ["Adresa", row.address],
    ["Razdoblje", periodLabel(row.period)],
    ["Stanje razdoblja", closed ? "Zatvoreno" : "U tijeku (provizija je privremena)"],
    ["Broj narudžbi", row.orders],
    ["Ukupan promet (€)", row.grossCents / 100],
    ["Stopa provizije (%)", Math.round(summary.rate * 100)],
    ["Provizija (€)", summary.commissionCents / 100],
    ["Za isplatu (€)", summary.payoutCents / 100],
    ["Status isplate", row.paidAt ? "Isplaćeno" : "Na čekanju"],
  ];
}

export function payoutFileName(restaurantId: string, period: string) {
  return `pokupi-${restaurantId}-${period}-do-${periodEnd(period).slice(8)}.xlsx`;
}

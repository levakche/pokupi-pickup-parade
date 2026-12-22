import { calculateCommission } from "./commission";

// Payout periods run 1–15 and 16–end of month; a period is named by its first day (YYYY-MM-DD).
const pad = (value: number) => String(value).padStart(2, "0");

function parts(start: string) {
  const match = /^(\d{4})-(\d{2})-(01|16)$/.exec(start);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month, day: Number(match[3]) };
}

export function isPeriodStart(start: string) {
  return parts(start) !== null;
}

export function periodEnd(start: string) {
  const period = parts(start);
  if (!period) throw new Error("Invalid period");
  const lastDay = period.day === 1 ? 15 : new Date(Date.UTC(period.year, period.month, 0)).getUTCDate();
  return `${period.year}-${pad(period.month)}-${pad(lastDay)}`;
}

function zagrebDate(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function currentPeriodStart(now: Date) {
  const today = zagrebDate(now);
  return `${today.slice(0, 8)}${Number(today.slice(8)) <= 15 ? "01" : "16"}`;
}

export function isPeriodClosed(start: string, now: Date) {
  return zagrebDate(now) > periodEnd(start);
}

export function periodLabel(start: string) {
  const period = parts(start);
  if (!period) return start;
  return `${period.day}.–${Number(periodEnd(start).slice(8))}. ${period.month}. ${period.year}.`;
}

// Reads an amount typed the Croatian way ("1.860,50") or with a decimal point ("1860.50"); returns cents.
export function parseEuros(text: string): number | null {
  let value = text.replace(/[\s€]/g, "");
  if (value.includes(",")) value = value.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(value)) value = value.replace(/\./g, "");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value)) return null;
  return Math.round(Number(value) * 100);
}

export function payoutSummary(grossCents: number, orders: number, closed: boolean) {
  const summary = calculateCommission(grossCents / 100, orders, closed);
  const commissionCents = Math.round(summary.commission * 100);
  return { rate: summary.rate, commissionCents, payoutCents: grossCents - commissionCents };
}

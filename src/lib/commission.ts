export const DISCOUNT_THRESHOLD = 250;
export const STANDARD_COMMISSION_RATE = 0.1;
export const REDUCED_COMMISSION_RATE = 0.07;

export type BillingPeriod = {
  startDay: number;
  endDay: number;
  month: number;
  year: number;
  daysRemaining: number;
  label: string;
};

export type CommissionSummary = {
  rate: number;
  commission: number;
  payout: number;
  remainingOrders: number;
  reducedRateApplied: boolean;
};

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function getBillingPeriod(date: Date): BillingPeriod {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const startDay = day <= 15 ? 1 : 16;
  const endDay = day <= 15 ? 15 : lastDay;
  const daysRemaining = Math.max(
    0,
    Math.round((Date.UTC(year, month, endDay) - Date.UTC(year, month, day)) / 86_400_000),
  );

  return {
    startDay,
    endDay,
    month: month + 1,
    year,
    daysRemaining,
    label: `${startDay}.–${endDay}. ${month + 1}. ${year}.`,
  };
}

export function calculateCommission(
  gross: number,
  orderCount: number,
  periodClosed: boolean,
): CommissionSummary {
  const reducedRateApplied = periodClosed && orderCount >= DISCOUNT_THRESHOLD;
  const rate = reducedRateApplied ? REDUCED_COMMISSION_RATE : STANDARD_COMMISSION_RATE;
  const commission = roundMoney(gross * rate);

  return {
    rate,
    commission,
    payout: roundMoney(gross - commission),
    remainingOrders: Math.max(0, DISCOUNT_THRESHOLD - orderCount),
    reducedRateApplied,
  };
}

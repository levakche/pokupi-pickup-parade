import { describe, expect, it } from "vitest";

import { calculateCommission, getBillingPeriod } from "@/lib/commission";

describe("commission rules", () => {
  it("keeps 10% for the whole period below 250 orders", () => {
    const result = calculateCommission(1000, 249, true);

    expect(result.rate).toBe(0.1);
    expect(result.commission).toBe(100);
    expect(result.payout).toBe(900);
  });

  it("applies 7% to the whole period once it reaches 250 orders", () => {
    const result = calculateCommission(1000, 250, true);

    expect(result.rate).toBe(0.07);
    expect(result.commission).toBe(70);
    expect(result.payout).toBe(930);
  });

  it("shows the provisional 10% rate before the period closes", () => {
    const result = calculateCommission(1000, 260, false);

    expect(result.rate).toBe(0.1);
    expect(result.reducedRateApplied).toBe(false);
    expect(result.commission).toBe(100);
  });

  it("uses the last calendar day for the second period", () => {
    const period = getBillingPeriod(new Date(2027, 1, 20));

    expect(period.startDay).toBe(16);
    expect(period.endDay).toBe(28);
    expect(period.label).toBe("16.–28. 2. 2027.");
  });

  it("uses the 15th as the end of the first period", () => {
    const period = getBillingPeriod(new Date(2026, 11, 10));

    expect(period.startDay).toBe(1);
    expect(period.endDay).toBe(15);
    expect(period.daysRemaining).toBe(5);
  });
});

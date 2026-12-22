import { describe, expect, it } from "vitest";
import { currentPeriodStart, isPeriodClosed, isPeriodStart, parseEuros, payoutSummary, periodEnd, periodLabel } from "@/lib/payouts";

describe("payout periods", () => {
  it("run 1–15 and 16–last day of the month", () => {
    expect(periodEnd("2026-12-01")).toBe("2026-12-15");
    expect(periodEnd("2026-12-16")).toBe("2026-12-31");
    expect(periodEnd("2027-02-16")).toBe("2027-02-28");
    expect(periodLabel("2026-12-16")).toBe("16.–31. 12. 2026.");
    expect(isPeriodStart("2026-12-10")).toBe(false);
  });
  it("pick the period by the date in Zagreb", () => {
    expect(currentPeriodStart(new Date("2026-12-22T15:00:00Z"))).toBe("2026-12-16");
    expect(currentPeriodStart(new Date("2026-12-15T22:30:00Z"))).toBe("2026-12-01");
    expect(currentPeriodStart(new Date("2026-12-15T23:30:00Z"))).toBe("2026-12-16");
    expect(isPeriodClosed("2026-12-01", new Date("2026-12-22T15:00:00Z"))).toBe(true);
    expect(isPeriodClosed("2026-12-16", new Date("2026-12-22T15:00:00Z"))).toBe(false);
  });
});

describe("payout amounts", () => {
  it("take 10 % below 250 orders and 7 % from 250 once the period is closed", () => {
    expect(payoutSummary(186000, 180, true)).toEqual({ rate: 0.1, commissionCents: 18600, payoutCents: 167400 });
    expect(payoutSummary(248000, 252, true)).toEqual({ rate: 0.07, commissionCents: 17360, payoutCents: 230640 });
    expect(payoutSummary(248000, 252, false).commissionCents).toBe(24800);
  });
  it("read turnover typed with a comma or a point", () => {
    expect(parseEuros("1.860,50")).toBe(186050);
    expect(parseEuros("1860.5")).toBe(186050);
    expect(parseEuros("2 480 €")).toBe(248000);
    expect(parseEuros("1.860")).toBe(186000);
    expect(parseEuros("-5")).toBeNull();
    expect(parseEuros("abc")).toBeNull();
    expect(parseEuros("")).toBeNull();
  });
});

import { exportPeriods, payoutSheetRows } from "@/lib/payout-export";

describe("Excel export per restaurant", () => {
  it("offers both halves of the running month and recorded periods", () => {
    expect(exportPeriods("2026-12-16", ["2026-12-16", "2026-11-16"])).toEqual(["2026-12-16", "2026-12-01", "2026-11-16"]);
  });
  it("lists only the order code and the amount after commission", () => {
    expect(payoutSheetRows([{ code: "PK-AAA111", subtotalCents: 950 }, { code: "PK-BBB222", subtotalCents: 2750 }], 0.1)).toEqual([
      ["Kod narudžbe", "Iznos za isplatu (€)"], ["PK-AAA111", 8.55], ["PK-BBB222", 24.75], ["Ukupno", 33.3],
    ]);
    expect(payoutSheetRows([{ code: "PK-CCC333", subtotalCents: 1000 }], 0.07)[1]).toEqual(["PK-CCC333", 9.3]);
  });
});

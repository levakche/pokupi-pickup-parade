import { describe, expect, it } from "vitest";
import { partnershipSchema, validIban, validOib } from "@/lib/partnership";

const valid = { ownerName: "Ana Anić", email: "ana@bistro-ana.hr", oib: "35045493332", restaurantName: "Bistro Ana", address: "Ilica 1, 10000 Zagreb", iban: "HR12 1001 0051 8630 0016 0", monthlyOrders: "120" };

describe("Partnership application", () => {
  it("accepts only an OIB with 11 digits and a correct check digit", () => {
    expect(validOib("35045493332")).toBe(true);
    expect(validOib("35045493331")).toBe(false);
    expect(validOib("3504549333")).toBe(false);
  });
  it("accepts only an IBAN with correct check digits", () => {
    expect(validIban("HR12 1001 0051 8630 0016 0")).toBe(true);
    expect(validIban("HR1310010051863000160")).toBe(false);
    expect(validIban("HR12100100518630001")).toBe(false);
  });
  it("requires every field and a whole number of monthly orders", () => {
    expect(partnershipSchema.parse(valid)).toMatchObject({ iban: "HR1210010051863000160", monthlyOrders: 120 });
    for (const key of Object.keys(valid)) expect(partnershipSchema.safeParse({ ...valid, [key]: "" }).success).toBe(false);
    expect(partnershipSchema.safeParse({ ...valid, monthlyOrders: "12.5" }).success).toBe(false);
    expect(partnershipSchema.safeParse({ ...valid, email: "ana.bistro" }).success).toBe(false);
  });
});

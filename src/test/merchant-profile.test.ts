import { describe, it, expect } from "vitest";
import {
  merchantSlotStart,
  daySchema,
  holidaySchema,
  validateSelections,
  merchantOrderingError,
  merchantOpen,
  mergeMerchantOffer,
  filterMerchantOffer,
  type PublicMerchant,
  type CatalogOption,
} from "@/lib/merchant-profile";
import { restaurants } from "@/lib/demo-data";
const options: CatalogOption[] = [
  "restaurant_type",
  "country",
  "city",
  "price",
  "cuisine",
  "food",
  "payment",
].map((kind) => ({
  id: kind,
  kind: kind as CatalogOption["kind"],
  name: kind,
  parent_id: kind === "city" ? "country" : null,
  active: true,
}));
const ids = options.map((o) => o.id);
const base: PublicMerchant = {
  id: "pizzeria-mondo",
  name: "Novo ime",
  address: "Nova 1, Split",
  cuisine: "Staro",
  description: "Opis",
  logo_path: "",
  cover_path: "",
  pickup_available: false,
  delivery_available: true,
  minimum_order_cents: 1000,
  preparation_minutes: 30,
  temporarily_closed: false,
  profile_ready: true,
  opening_hours: Array.from({ length: 7 }, () => ({ open: true, from: "09:00", to: "22:00" })),
  holiday_hours: [],
  selections: [
    { id: "food-pizza", kind: "food", name: "Pizze" },
    { id: "vegan", kind: "dietary", name: "Vegansko" },
    { id: "italian", kind: "cuisine", name: "Talijanska" },
    { id: "payment-card", kind: "payment", name: "Kartica" },
  ],
};
const now = new Date("2026-12-28T12:00:00Z");
describe("merchant profile rules", () => {
  it("uses 30 minute slot boundaries", () => {
    expect(merchantSlotStart(new Date("2026-12-28T12:29:59Z"))).toBe(
      Date.parse("2026-12-28T12:00:00Z"),
    );
    expect(merchantSlotStart(new Date("2026-12-28T12:30:00Z"))).toBe(
      Date.parse("2026-12-28T12:30:00Z"),
    );
  });
  it("requires one country city type price and linked city", () => {
    expect(validateSelections(options, ids)).toBeNull();
    expect(
      validateSelections(
        options,
        ids.filter((id) => id !== "country"),
      ),
    ).not.toBeNull();
    expect(
      validateSelections(
        options.map((o) => (o.kind === "city" ? { ...o, parent_id: "other" } : o)),
        ids,
      ),
    ).not.toBeNull();
  });
  it("rejects duplicates and new inactive selections but preserves old inactive selections", () => {
    expect(validateSelections(options, [...ids, "food"])).not.toBeNull();
    const inactive = options.map((o) => ({ ...o, active: o.kind !== "food" }));
    expect(validateSelections(inactive, ids)).not.toBeNull();
    expect(validateSelections(inactive, ids, ["food"])).toBeNull();
  });
  it("requires closing after opening and valid holiday dates", () => {
    expect(daySchema.safeParse({ open: true, from: "23:00", to: "10:00" }).success).toBe(false);
    expect(
      holidaySchema.safeParse({ date: "2026-02-30", open: false, from: "09:00", to: "22:00" })
        .success,
    ).toBe(false);
  });
  it("holiday hours override weekly hours, and temporary closure wins", () => {
    expect(merchantOpen(base, now)).toBe(true);
    expect(
      merchantOpen(
        {
          ...base,
          holiday_hours: [{ date: "2026-12-28", open: false, from: "09:00", to: "22:00" }],
        },
        now,
      ),
    ).toBe(false);
    expect(merchantOpen({ ...base, temporarily_closed: true }, now)).toBe(false);
  });
  it("blocks unavailable mode and minimum, allows permitted card order", () => {
    expect(merchantOrderingError(base, "pickup", 1500, "card", now)).not.toBeNull();
    expect(merchantOrderingError(base, "delivery", 999, "card", now)).not.toBeNull();
    expect(merchantOrderingError(base, "delivery", 1000, "card", now)).toBeNull();
    expect(merchantOrderingError(base, "delivery", 1000, "apple_pay", now)).not.toBeNull();
  });
  it("overlays metadata without changing menu prices and preserves existing category links after rename", () => {
    const rows = mergeMerchantOffer(restaurants, [base]);
    const row = rows.find((r) => r.id === base.id)!;
    expect(row.name).toBe("Novo ime");
    expect(row.address).toBe("Nova 1, Split");
    expect(row.categories).toContain("Pizza");
    expect(row.cuisine).toBe("Talijanska");
    expect(row.menu).toEqual(restaurants[0]!.menu);
  });
  it("filters by stored classifications and modes without treating unrelated URL state as a filter", () => {
    const rows = mergeMerchantOffer(restaurants, [base]);
    expect(
      filterMerchantOffer(rows, [base], { dietary: "vegan", mode: "delivery" }).map((r) => r.id),
    ).toEqual(["pizzeria-mondo"]);
    expect(filterMerchantOffer(rows, [base], { dietary: "vegan", mode: "pickup" })).toEqual([]);
  });
  it("new restaurants appear without fabricated menus", () => {
    const rows = mergeMerchantOffer(restaurants, [{ ...base, id: "new" }]);
    expect(rows.find((r) => r.id === "new")?.menu).toEqual([]);
  });
});

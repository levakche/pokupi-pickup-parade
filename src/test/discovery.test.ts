import { describe, expect, it } from "vitest";
import { discoveryContent } from "@/lib/discovery";
import { categoryRestaurants } from "@/lib/food-categories";
import { restaurants } from "@/lib/demo-data";

describe("Discovery food selections", () => {
  it("keeps every dish below the displayed lunch price limit", () => {
    const rows = categoryRestaurants(restaurants, "Sve", "Zagreb", "", false, "name");
    const { dishes } = discoveryContent(rows, "lunch");
    expect(dishes.length).toBeGreaterThan(0);
    expect(dishes.every(({ item }) => item.price < 8.49)).toBe(true);
    expect(dishes.some(({ item }) => item.id === "margherita")).toBe(false);
  });
  it("does not bring back restaurants outside the address or search selection", () => {
    const rows = categoryRestaurants(restaurants, "Sve", "Zagreb", "Mondo", false, "name");
    expect(discoveryContent(rows, "recommended").restaurants.map((row) => row.id)).toEqual(["pizzeria-mondo"]);
    expect(discoveryContent(categoryRestaurants(restaurants, "Sve", "Split", "", false, "name"), "lunch").dishes).toEqual([]);
  });
  it("shows bakeries and restaurants with sweets, not unrelated restaurants", () => {
    const { restaurants: selected } = discoveryContent(restaurants, "bakery");
    expect(selected.map((row) => row.id)).toEqual(["pizzeria-mondo", "pekara-mlinar"]);
  });
});
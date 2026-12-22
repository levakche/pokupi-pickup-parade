import { describe, expect, it } from "vitest";
import { categoryRestaurants, foodPages } from "@/lib/food-categories";
import { restaurants } from "@/lib/demo-data";

describe("Ponuda kategorije", () => {
  it("svaka od šest kategorija prikazuje samo svoju ponudu", () => {
    expect(foodPages).toHaveLength(6);
    for (const category of foodPages) {
      const result = categoryRestaurants(restaurants, category.label, "Zagreb", "", false, "name");
      expect(result.length).toBeGreaterThan(0);
      expect(result.every((row) => row.categories.includes(category.label))).toBe(true);
    }
  });
  it("ne prikazuje drugi grad ili ponudu bez adrese", () => {
    expect(categoryRestaurants(restaurants, "Pizza", "Split", "", false, "name")).toEqual([]);
    expect(categoryRestaurants(restaurants, "Pizza", "", "", false, "name")).toEqual([]);
  });
  it("pretražuje i nazive jela", () => {
    expect(categoryRestaurants(restaurants, "Pizza", "Zagreb", "Diavola", false, "name").map((row) => row.id)).toEqual(["pizzeria-mondo"]);
    expect(categoryRestaurants(restaurants, "Pizza", "Zagreb", "smash", false, "name")).toEqual([]);
  });
  it("filter otvorenih isključuje zatvorenu pekaru", () => {
    expect(categoryRestaurants(restaurants, "Pekara", "Zagreb", "", true, "name")).toEqual([]);
  });
  it("sortira po najnižoj cijeni iz jelovnika", () => {
    const rows = categoryRestaurants(restaurants, "Sve", "Zagreb", "", false, "price");
    expect(rows[0]?.id).toBe("pekara-mlinar");
    const prices = rows.map((row) => Math.min(...row.menu.map((item) => item.price)));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
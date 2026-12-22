import { describe, expect, it } from "vitest";
import { cityFromGuestAddress, extractAddressCities, restaurantMatchesCity } from "@/lib/location";

describe("address city filtering", () => {
  it("takes Zagreb from the street address city, not the county", () => {
    const results = extractAddressCities({
      status: "OK",
      results: [
        {
          place_id: "street",
          formatted_address: "Ilica 13, Zagreb, Hrvatska",
          address_components: [
            { long_name: "Zagrebačka županija", types: ["administrative_area_level_1"] },
            { long_name: "Zagreb", types: ["locality"] },
            { long_name: "Hrvatska", types: ["country"] },
          ],
        },
      ],
    });
    expect(results[0]?.city).toBe("Zagreb");
    expect(restaurantMatchesCity("Ilica 42, Zagreb", results[0]?.city ?? "")).toBe(true);
  });
  it("does not show Zagreb restaurants for an address in Split", () => {
    expect(restaurantMatchesCity("Ilica 42, Zagreb", "Split")).toBe(false);
  });
  it("requires a selected city rather than showing all restaurants", () => {
    expect(restaurantMatchesCity("Ilica 42, Zagreb", "")).toBe(false);
  });
  it("returns no choices when Google finds no matching address", () => {
    expect(extractAddressCities({ status: "ZERO_RESULTS", results: [] })).toEqual([]);
  });
});

describe("guest address entry", () => {
  it("reads the explicitly entered Zagreb city from an address", () => {
    expect(cityFromGuestAddress("Ilica 13, Zagreb")).toBe("Zagreb");
  });
  it("reads Split without replacing it with Zagreb", () => {
    expect(cityFromGuestAddress("Marmontova 8, 21000 Split")).toBe("Split");
  });
  it("does not guess a city when only a street is entered", () => {
    expect(cityFromGuestAddress("Ilica 13")).toBeNull();
  });
});

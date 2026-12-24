import { describe, expect, it } from "vitest";
import { addressOutsideOffer } from "@/lib/home-availability";

const rows = [{ address: "Ilica 13, Zagreb" }];
describe("Početna dostupnost adrese", () => {
  it("prikazuje nedostupnost za grad bez ponude", () => {
    expect(addressOutsideOffer(rows, "Split", false)).toBe(true);
  });
  it("vraća kategorije tijekom unosa nove adrese", () => {
    expect(addressOutsideOffer(rows, "Split", true)).toBe(false);
  });
  it("prikazuje kategorije za dostupnu i još neunesenu adresu", () => {
    expect(addressOutsideOffer(rows, " Zagreb ", false)).toBe(false);
    expect(addressOutsideOffer(rows, "", false)).toBe(false);
  });
});
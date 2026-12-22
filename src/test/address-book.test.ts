import { describe, expect, it } from "vitest";
import { addressDetailsSchema, freshAddressCoordinates, type SavedCustomerAddress } from "@/lib/address-book";
const row: SavedCustomerAddress = { id: "00000000-0000-4000-8000-000000000001", user_id: "00000000-0000-4000-8000-000000000002", address: "Ilica 13, Zagreb", city: "Zagreb", building_type: "apartment", floor: "2", door: "4", notes: "Ulaz iz dvorišta", label: "Dom", latitude: 45.8, longitude: 15.9, located_at: "2026-12-01T12:00:00Z", created_at: "2026-12-01T12:00:00Z" };
describe("Address details", () => {
 it("keeps building, floor, door and label when saving an address", () => {
  const parsed = addressDetailsSchema.parse(row);
  expect(parsed).toMatchObject({ building_type: "apartment", floor: "2", door: "4", notes: "Ulaz iz dvorišta", label: "Dom", city: "Zagreb" });
 });
 it("never displays Google coordinates older than 30 days", () => {
  expect(freshAddressCoordinates(row, Date.parse("2026-12-15T12:00:00Z"))).toEqual({ lat: 45.8, lng: 15.9 });
  expect(freshAddressCoordinates(row, Date.parse("2026-12-31T12:00:00Z"))).toBeNull();
 });
});

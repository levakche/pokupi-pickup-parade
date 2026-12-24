import { restaurantMatchesCity } from "@/lib/location";

// Coverage follows the same city matching as discovery, not temporary closures or search filters.
export function addressOutsideOffer(restaurants: readonly { address: string }[], city: string, editing: boolean) {
  return !editing && !!city.trim() && !restaurants.some((restaurant) => restaurantMatchesCity(restaurant.address, city));
}
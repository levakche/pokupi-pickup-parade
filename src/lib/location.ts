import { z } from "zod";

const componentSchema = z.object({ long_name: z.string(), types: z.array(z.string()) });
export const geocodeSchema = z.object({
  status: z.string(),
  results: z
    .array(
      z.object({
        place_id: z.string(),
        formatted_address: z.string(),
        address_components: z.array(componentSchema),
        types: z.array(z.string()).optional(),
      }),
    )
    .optional(),
});
export function extractAddressCities(payload: unknown) {
  const response = geocodeSchema.parse(payload);
  if (response.status === "ZERO_RESULTS") return [];
  if (response.status !== "OK")
    throw new Error("Google Maps nije pronašao adresu. Pokušajte ponovno kasnije.");
  return (response.results ?? [])
    .flatMap((result) => {
      const country = result.address_components.find((part) => part.types.includes("country"));
      if (country?.long_name !== "Croatia" && country?.long_name !== "Hrvatska") return [];
      const city = ["locality", "postal_town", "administrative_area_level_3"]
        .map(
          (type) => result.address_components.find((part) => part.types.includes(type))?.long_name,
        )
        .find(Boolean);
      return city ? [{ id: result.place_id, address: result.formatted_address, city }] : [];
    })
    .slice(0, 5);
}
export function restaurantMatchesCity(address: string, city: string) {
  const normalize = (value: string) => value.trim().toLocaleLowerCase("hr");
  return !!city && normalize(address.split(",").at(-1) ?? "") === normalize(city);
}

// Guest input is deliberately not represented as a Google-verified address.
export function cityFromGuestAddress(address: string): string | null {
  const match = address
    .trim()
    .match(/^.+\s\d+[\p{L}]?\s*,\s*(?:\d{5}\s+)?([\p{L}][\p{L} .'-]{1,60})$/u);
  return match?.[1]?.trim() ?? null;
}

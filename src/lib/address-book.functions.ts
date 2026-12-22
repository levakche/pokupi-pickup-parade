import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { addressDetailsSchema } from "@/lib/address-book";
import { extractAddressCities } from "@/lib/location";

export const listCustomerAddresses = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("customer_addresses").select("*").order("created_at", { ascending: false }).order("id").limit(100);
  if (error) throw new Error("Adrese nije moguće učitati. Pokušaj ponovno.");
  return data.map((row) => row.located_at && Date.now() - Date.parse(row.located_at) < 30 * 86400000 ? row : { ...row, latitude: null, longitude: null, located_at: null });
});
export const saveAddressDetails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(addressDetailsSchema).handler(async ({ context, data }) => {
  const { id, ...details } = data;
  const { data: result, error } = await context.supabase.rpc("save_address_details", { p_id: id ?? null!, p_data: details });
  if (error || !result) throw new Error("Adresu nije moguće spremiti. Pokušaj ponovno.");
  return result;
});
export const selectCustomerAddress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ context, data }) => {
  const { data: result, error } = await context.supabase.rpc("select_saved_address", { p_id: data.id });
  if (error || !result) throw new Error("Adresu nije moguće odabrati. Pokušaj ponovno.");
  return result;
});
export const prepareCustomerAddress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  address: z.string().trim().max(180).optional(), placeId: z.string().regex(/^[\w-]+$/).max(300).optional(), sessionToken: z.string().uuid().optional(),
  position: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
})).handler(async ({ data }) => {
  const { mapsRequest } = await import("@/lib/location.server");
  if (data.placeId && data.sessionToken) {
    const payload = await mapsRequest(`/places/v1/places/${encodeURIComponent(data.placeId)}?sessionToken=${data.sessionToken}&languageCode=hr`, { headers: { "X-Goog-FieldMask": "id,formattedAddress,addressComponents,location" } });
    const place = z.object({ id: z.string(), formattedAddress: z.string(), addressComponents: z.array(z.object({ longText: z.string(), types: z.array(z.string()) })), location: z.object({ latitude: z.number(), longitude: z.number() }) }).parse(payload);
    const choice = extractAddressCities({ status: "OK", results: [{ place_id: place.id, formatted_address: place.formattedAddress, address_components: place.addressComponents.map((p) => ({ long_name: p.longText, types: p.types })) }] })[0];
    if (!choice) throw new Error("Odaberi adresu u Hrvatskoj s navedenim gradom.");
    return { ...choice, latitude: place.location.latitude, longitude: place.location.longitude };
  }
  if (!data.position && (!data.address || data.address.length < 4)) throw new Error("Unesi ulicu, kućni broj i grad.");
  const query = new URLSearchParams({ language: "hr", region: "hr", ...(data.position ? { latlng: `${data.position.lat},${data.position.lng}` } : { address: data.address!, components: "country:HR" }) });
  const payload = await mapsRequest(`/maps/api/geocode/json?${query}`);
  const choices = extractAddressCities(payload);
  if (!choices[0] || (!data.position && choices.length !== 1)) throw new Error("Odaberi prijedlog ili dopuni ulicu, kućni broj i grad.");
  const geo = z.object({ results: z.array(z.object({ place_id: z.string(), geometry: z.object({ location: z.object({ lat: z.number(), lng: z.number() }) }) })) }).parse(payload);
  const location = geo.results.find((row) => row.place_id === choices[0]?.id)?.geometry.location;
  if (!location) throw new Error("Lokaciju adrese nije moguće pronaći.");
  return { ...choices[0], latitude: data.position?.lat ?? location.lat, longitude: data.position?.lng ?? location.lng };
});

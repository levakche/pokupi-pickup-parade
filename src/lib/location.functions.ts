import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { extractAddressCities } from "@/lib/location";

export const getSavedAddress = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("profiles").select("saved_address,saved_city").eq("id", context.userId).maybeSingle();
    if (error) throw new Error("Spremljenu adresu nije moguće učitati.");
    return data;
  });

export const saveCustomerAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ address: z.string().trim().min(4).max(180), city: z.string().trim().min(1).max(100) }))
  .handler(async ({ context, data }) => {
    const { data: profile, error } = await context.supabase.from("profiles").update({ saved_address: data.address, saved_city: data.city }).eq("id", context.userId).select("id").single();
    if (error || !profile) throw new Error("Adresu nije moguće spremiti u račun. Pokušaj ponovno.");
    return { city: data.city, address: data.address };
  });

export const suggestAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ input: z.string().trim().min(3).max(180), sessionToken: z.string().uuid() }))
  .handler(async ({ data }) => {
    const { mapsRequest } = await import("@/lib/location.server");
    const payload = await mapsRequest("/places/v1/places:autocomplete", {
      method: "POST",
      headers: { "X-Goog-FieldMask": "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text" },
      body: JSON.stringify({ input: data.input, sessionToken: data.sessionToken, includedRegionCodes: ["hr"], languageCode: "hr", locationBias: { circle: { center: { latitude: 45.815, longitude: 15.982 }, radius: 50000 } } }),
    });
    const parsed = z.object({ suggestions: z.array(z.object({ placePrediction: z.object({ placeId: z.string(), text: z.object({ text: z.string() }) }).optional() })).optional() }).parse(payload);
    return (parsed.suggestions ?? []).flatMap((item) => item.placePrediction ? [{ id: item.placePrediction.placeId, address: item.placePrediction.text.text }] : []).slice(0, 5);
  });

export const resolveAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().regex(/^[\w-]+$/).max(300), sessionToken: z.string().uuid() }))
  .handler(async ({ data }) => {
    const { mapsRequest } = await import("@/lib/location.server");
    const payload = await mapsRequest(`/places/v1/places/${encodeURIComponent(data.id)}?sessionToken=${data.sessionToken}&languageCode=hr`, {
      headers: { "X-Goog-FieldMask": "id,formattedAddress,addressComponents" },
    });
    const place = z.object({ id: z.string(), formattedAddress: z.string(), addressComponents: z.array(z.object({ longText: z.string(), types: z.array(z.string()) })) }).parse(payload);
    const choices = extractAddressCities({ status: "OK", results: [{ place_id: place.id, formatted_address: place.formattedAddress, address_components: place.addressComponents.map((part) => ({ long_name: part.longText, types: part.types })) }] });
    if (!choices[0]) throw new Error("Odaberi adresu u Hrvatskoj s navedenim gradom.");
    return choices[0];
  });

export const findAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ address: z.string().trim().min(4).max(180) }))
  .handler(async ({ data }) => {
    const key = process.env["GOOGLE_MAPS_API_KEY"];
    const token = process.env["LOVABLE_API_KEY"];
    if (!key || !token) throw new Error("Google Maps još nije povezan.");
    const params = new URLSearchParams({
      address: data.address,
      components: "country:HR",
      language: "hr",
      region: "hr",
    });
    const response = await fetch(
      `https://connector-gateway.lovable.dev/google_maps/maps/api/geocode/json?${params}`,
      {
        headers: { Authorization: `Bearer ${token}`, "X-Connection-Api-Key": key },
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok) {
      const body = await response.text();
      console.error(`Google Maps [${response.status}]: ${body}`);
      if (response.status === 403) {
        if (body.includes("API_KEY_HTTP_REFERRER_BLOCKED"))
          throw new Error(
            "Google Maps je odbio zahtjev: serverski ključ ima ograničenje web-adresa. Vlasnik treba ispraviti ograničenja ključa u Google Cloud Console.",
          );
        if (body.includes("API_KEY_SERVICE_BLOCKED"))
          throw new Error(
            "Google Maps je odbio zahtjev: potrebno je omogućiti Geocoding API za serverski ključ u Google Cloud Console.",
          );
        throw new Error("Google Maps je odbio pristup (403). Provjerite postavke povezivanja.");
      }
      throw new Error(
        `Google Maps trenutačno nije dostupan (${response.status}). Pokušajte kasnije.`,
      );
    }
    return extractAddressCities(await response.json());
  });

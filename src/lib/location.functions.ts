import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { extractAddressCities } from "@/lib/location";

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

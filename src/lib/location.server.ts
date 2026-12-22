export async function mapsRequest(path: string, options: RequestInit = {}): Promise<unknown> {
  const key = process.env["GOOGLE_MAPS_API_KEY"];
  const token = process.env["LOVABLE_API_KEY"];
  if (!key || !token) throw new Error("Google Maps još nije povezan.");
  const response = await fetch(`https://connector-gateway.lovable.dev/google_maps${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, "X-Connection-Api-Key": key, "Content-Type": "application/json", ...options.headers },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Google Maps [${response.status}]: ${body}`);
    if (response.status === 403) {
      if (body.includes("API_KEY_HTTP_REFERRER_BLOCKED")) throw new Error("Google Maps serverski ključ ima ograničenje web-adresa. Vlasnik treba ispraviti ograničenja u Google Cloud Console.");
      if (body.includes("API_KEY_SERVICE_BLOCKED")) throw new Error("Potrebno je omogućiti Places API (New) za serverski ključ u Google Cloud Console.");
      throw new Error("Google Maps je odbio pristup (403). Provjerite ograničenja serverskog ključa.");
    }
    throw new Error(`Google Maps trenutačno nije dostupan (${response.status}). Pokušajte kasnije.`);
  }
  return response.json();
}
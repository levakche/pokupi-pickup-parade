import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
// Only paths saved as public branding for an unfrozen, completed profile can be signed.
export const getMerchantImage = createServerFn({ method: "GET" })
  .inputValidator(
    z.object({ id: z.string().min(1).max(80), kind: z.enum(["logo", "cover"]) }).strict(),
  )
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const client = createClient(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
            headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const profiles = await client.rpc("public_merchant_profiles");
    if (profiles.error) return { url: null };
    const p = (
      profiles.data as {
        id: string;
        profile_ready: boolean;
        logo_path: string;
        cover_path: string;
      }[]
    ).find((p) => p.id === data.id && p.profile_ready);
    const path = data.kind === "logo" ? p?.logo_path : p?.cover_path;
    if (!path || !path.startsWith(data.id + "/")) return { url: null };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await supabaseAdmin.storage
      .from("restaurant-branding")
      .createSignedUrl(path, 300);
    if (signed.error) return { url: null };
    return {
      url: signed.data.signedUrl.replace(
        process.env["SUPABASE_URL"]!,
        import.meta.env["VITE_SUPABASE_URL"],
      ),
    };
  });

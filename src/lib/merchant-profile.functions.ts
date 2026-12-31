import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { merchantDataSchema, optionSchema } from "./merchant-profile";
export const getMerchantProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "restaurant",
    });
    if (role.error || !role.data) throw new Error("Pristup je dostupan samo restoranu.");
    const r = await context.supabase
      .from("restaurants")
      .select("*")
      .eq("owner_user_id", context.userId)
      .order("id")
      .limit(100);
    if (r.error) throw new Error("Profil nije moguće učitati.");
    const ids = r.data.map((r) => r.id);
    const s = ids.length
      ? await context.supabase
          .from("restaurant_catalog_selections")
          .select("restaurant_id,option_id")
          .in("restaurant_id", ids)
      : { data: [], error: null };
    if (s.error) throw new Error("Odabire nije moguće učitati.");
    return { restaurants: r.data, selections: s.data ?? [] };
  });
export const saveMerchantProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z
      .object({
        id: z.string().min(1).max(80),
        profile: merchantDataSchema,
        optionIds: z.array(z.string().min(1).max(80)).max(150),
      })
      .strict(),
  )
  .handler(async ({ context, data }) => {
    const result = await context.supabase.rpc("save_merchant_profile", {
      p_restaurant_id: data.id,
      p_data: data.profile,
      p_option_ids: data.optionIds,
    });
    if (result.error) {
      console.error("[merchant] save", result.error.code);
      return {
        error: "Profil nije spremljen. Provjeri obavezna polja, radno vrijeme i dostupnost opcija.",
      };
    }
    return { ok: true };
  });
export const saveCatalogOption = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    optionSchema
      .omit({ id: true })
      .extend({ id: z.string().min(1).max(80).optional(), name: z.string().trim().min(1).max(80) })
      .strict(),
  )
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) return { error: "Administratorski pristup je obavezan." };
    const { id, ...values } = data;
    const result = id
      ? await context.supabase
          .from("merchant_catalog_options")
          .update({ name: values.name, active: values.active })
          .eq("id", id)
          .select("id")
      : await context.supabase.from("merchant_catalog_options").insert(values).select("id");
    if (result.error || !result.data?.length)
      return {
        error:
          "Opcija nije spremljena. Provjeri postoji li već isti naziv i je li odabrana država.",
      };
    return { ok: true };
  });

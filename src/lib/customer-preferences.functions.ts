import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const readCustomerPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("profiles").select("app_language,app_appearance").eq("id", context.userId).maybeSingle();
    if (error) throw new Error("Postavke nije moguće učitati.");
    return data;
  });
export const saveCustomerPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ app_language: z.enum(["hr", "en"]), app_appearance: z.enum(["light", "dark"]) }))
  .handler(async ({ context, data }) => {
    const { data: saved, error } = await context.supabase.from("profiles").update(data).eq("id", context.userId).select("app_language,app_appearance").single();
    if (error || !saved) throw new Error("Postavke nije moguće spremiti. Pokušaj ponovno.");
    return saved;
  });

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isPeriodStart, periodEnd } from "./payouts";

type Result = { ok: true } | { error: string };
const failed = "Spremanje nije uspjelo. Pokušajte ponovno.";
const payoutKey = { restaurantId: z.string().min(1).max(80), periodStart: z.string().refine(isPeriodStart) };

// Every write here runs as the signed-in caller, so the database lets it through only for an admin.
export const createRestaurant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    name: z.string().trim().min(2).max(80), cuisine: z.string().trim().max(80),
    street: z.string().trim().min(2).max(120).refine((value) => !value.includes(",")), city: z.string().trim().min(2).max(60).refine((value) => !value.includes(",")),
  }).strict())
  .handler(async ({ context, data }): Promise<Result> => {
    const { error } = await context.supabase.from("restaurants").insert({ name: data.name, cuisine: data.cuisine, address: `${data.street}, ${data.city}` });
    if (error) { console.error("[admin] create restaurant", error.code); return { error: failed }; }
    return { ok: true };
  });

export const setRestaurantFrozen = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().min(1).max(80), frozen: z.boolean() }).strict())
  .handler(async ({ context, data }): Promise<Result> => {
    const { data: rows, error } = await context.supabase.from("restaurants").update({ is_frozen: data.frozen }).eq("id", data.id).select("id");
    if (error || rows.length === 0) { console.error("[admin] freeze restaurant", error?.code ?? "no row"); return { error: failed }; }
    return { ok: true };
  });

// Adjusts the turnover and order count of one payout; a payout already marked paid stays as it was paid.
export const savePayout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ...payoutKey, orders: z.number().int().min(0).max(1_000_000), grossCents: z.number().int().min(0).max(1_000_000_000) }).strict())
  .handler(async ({ context, data }): Promise<Result> => {
    const table = context.supabase.from("restaurant_payouts");
    const existing = await table.select("id, paid_at").eq("restaurant_id", data.restaurantId).eq("period_start", data.periodStart).maybeSingle();
    if (existing.error) { console.error("[admin] read payout", existing.error.code); return { error: failed }; }
    if (existing.data?.paid_at) return { error: "Isplata je već izvršena. Za izmjenu je najprije vratite na čekanje." };
    const values = { orders: data.orders, gross_cents: data.grossCents, updated_at: new Date().toISOString() };
    if (existing.data) {
      const { data: rows, error } = await context.supabase.from("restaurant_payouts").update(values).eq("id", existing.data.id).is("paid_at", null).select("id");
      if (error || rows.length === 0) { console.error("[admin] update payout", error?.code ?? "no row"); return { error: failed }; }
      return { ok: true };
    }
    const { error } = await context.supabase.from("restaurant_payouts").insert({ ...values, restaurant_id: data.restaurantId, period_start: data.periodStart, period_end: periodEnd(data.periodStart) });
    if (error) { console.error("[admin] insert payout", error.code); return { error: failed }; }
    return { ok: true };
  });

export const setPayoutPaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ...payoutKey, paid: z.boolean() }).strict())
  .handler(async ({ context, data }): Promise<Result> => {
    const { error } = await context.supabase.from("restaurant_payouts").upsert(
      { restaurant_id: data.restaurantId, period_start: data.periodStart, period_end: periodEnd(data.periodStart), paid_at: data.paid ? new Date().toISOString() : null },
      { onConflict: "restaurant_id,period_start" },
    );
    if (error) { console.error("[admin] mark payout", error.code); return { error: failed }; }
    return { ok: true };
  });

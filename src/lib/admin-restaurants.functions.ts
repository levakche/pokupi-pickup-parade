import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isPeriodStart, periodEnd } from "./payouts";

type Result = { ok: true } | { error: string };
const failed = "Spremanje nije uspjelo. Pokušajte ponovno.";
const payoutKey = { restaurantId: z.string().min(1).max(80), periodStart: z.string().refine(isPeriodStart) };

// Every write here runs as the signed-in caller, so the database lets it through only for an admin.
// Adds a restaurant together with its sign-in account: the restaurant gets an email with a link to set its password.
export const createRestaurant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    name: z.string().trim().min(2).max(80), cuisine: z.string().trim().max(80), email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
    street: z.string().trim().min(2).max(120).refine((value) => !value.includes(",")), city: z.string().trim().min(2).max(60).refine((value) => !value.includes(",")),
  }).strict())
  .handler(async ({ context, data }): Promise<Result> => {
    const admin = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (admin.error || !admin.data) return { error: failed };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const origin = getRequestHeader("origin") ?? new URL(getRequest().url).origin;
    const invite = await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, { redirectTo: `${origin}/reset-password` });
    if (invite.error || !invite.data.user) {
      console.error("[admin] invite restaurant", invite.error?.code ?? "no user");
      return { error: invite.error?.code === "email_exists" ? "Račun s tom e-adresom već postoji. Upišite drugu e-adresu." : "Pozivnicu nije moguće poslati. Provjerite e-adresu i pokušajte ponovno." };
    }
    const userId = invite.data.user.id;
    // The new account is a restaurant only: it gets that role and loses the customer role every sign-up starts with.
    const role = await supabaseAdmin.from("user_roles").insert({ user_id: userId, role: "restaurant" });
    const created = role.error ? role : await supabaseAdmin.from("restaurants").insert({ name: data.name, cuisine: data.cuisine, address: `${data.street}, ${data.city}`, contact_email: data.email, owner_user_id: userId });
    if (created.error) {
      console.error("[admin] create restaurant", created.error.code);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return { error: failed };
    }
    const customer = await supabaseAdmin.from("user_roles").delete().eq("user_id", userId).eq("role", "customer");
    if (customer.error) console.error("[admin] customer role kept", customer.error.code);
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

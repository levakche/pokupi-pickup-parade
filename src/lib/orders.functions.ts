import { merchantOrderingError, type PublicMerchant } from "./merchant-profile";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { cartDetails, orderTotals, parseCart } from "./cart";
import { verifiedDemoPayment } from "./demo-payments";
import { walletNames } from "./payment-methods";
import { isActiveOrder, orderItemsSchema, type StoredOrder } from "./orders";

const failed = "Narudžbu nije moguće spremiti. Pokušaj ponovno.";

// Records a confirmed demo order. Amounts come from the menu; a paid Apple Pay or Google Pay order must match its test payment.
export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    cart: z.unknown(), mode: z.enum(["pickup", "delivery"]),
    note: z.string().trim().max(300).optional(), address: z.string().trim().max(200).optional(),
    payment: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("card"), label: z.string().trim().min(1).max(60) }),
      z.object({ kind: z.enum(["apple_pay", "google_pay"]), sessionId: z.string().regex(/^cs_test_[a-zA-Z0-9]+$/) }),
    ]),
  }).strict())
  .handler(async ({ context, data }): Promise<{ code: string } | { error: string }> => {
    try {
      const details = cartDetails(parseCart(data.cart));
      if (!details) return { error: "Košarica je prazna" };
      const staff = await context.supabase.from("user_roles").select("role").in("role", ["admin", "restaurant"]).limit(1);
      if (staff.error || staff.data.length > 0) return { error: "Ovaj račun ne može naručivati." };
      const profiles = await context.supabase.rpc("public_merchant_profiles");
      if (profiles.error) return { error: "Ponudu nije moguće provjeriti. Pokušaj ponovno." };
      const merchant = profiles.data.find(p=>p.id===details.restaurant.id);
      const orderingError = merchantOrderingError(merchant as unknown as PublicMerchant | undefined, data.mode, details.subtotalCents, data.payment.kind);
      if (orderingError) return { error: orderingError };
      const totals = orderTotals(details, data.mode);
      if (totals.mode === "delivery" && !data.address) return { error: "Za dostavu najprije odaberi adresu." };
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      let sessionId: string | null = null;
      if (data.payment.kind !== "card") {
        const { createStripeClient } = await import("./stripe.server");
        const session = await createStripeClient("sandbox").checkout.sessions.retrieve(data.payment.sessionId);
        if (!verifiedDemoPayment(session, context.userId)) return { error: "Plaćanje još nije potvrđeno. Provjeri ponovno." };
        if (session.amount_total !== totals.totalCents) return { error: failed };
        sessionId = session.id;
        const existing = await supabaseAdmin.from("customer_orders").select("code").eq("payment_session_id", sessionId).eq("user_id", context.userId).maybeSingle();
        if (existing.data) return { code: existing.data.code };
      }
      const code = `PK-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const { error } = await supabaseAdmin.from("customer_orders").insert({
        user_id: context.userId, code, restaurant_id: details.restaurant.id, restaurant_name: details.restaurant.name, restaurant_address: details.restaurant.address,
        items: details.lines.map((line) => ({ name: line.item.name, addons: line.addons.map((addon) => addon.name), quantity: line.quantity, unitCents: line.totalCents / line.quantity })),
        subtotal_cents: details.subtotalCents, delivery_cents: totals.deliveryCents, total_cents: totals.totalCents, mode: totals.mode,
        delivery_address: totals.mode === "delivery" ? data.address ?? null : null, note: data.note || null,
        payment_label: data.payment.kind === "card" ? data.payment.label : walletNames[data.payment.kind], payment_session_id: sessionId, is_demo: true,
      });
      if (error) { console.error("[orders] insert failed", error.code); return { error: failed }; }
      return { code };
    } catch (error) {
      console.error("[orders]", error instanceof Error ? error.message : "unknown");
      return { error: failed };
    }
  });

export const listMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StoredOrder[]> => {
    const { data, error } = await context.supabase.from("customer_orders")
      .select("id, code, restaurant_id, restaurant_name, restaurant_address, created_at, items, subtotal_cents, delivery_cents, total_cents, mode, delivery_address, payment_label, payment_session_id, status, is_demo")
      .order("created_at", { ascending: false }).order("id").limit(50);
    if (error) throw new Error("Narudžbe nije moguće učitati. Pokušaj ponovno.");
    const now = Date.now();
    return data.map((row) => ({
      id: row.id, code: row.code, restaurantId: row.restaurant_id, restaurant: row.restaurant_name, restaurantAddress: row.restaurant_address, createdAt: row.created_at,
      items: orderItemsSchema.catch([]).parse(row.items), subtotalCents: row.subtotal_cents, deliveryCents: row.delivery_cents, totalCents: row.total_cents,
      mode: row.mode === "delivery" ? "delivery" : "pickup", deliveryAddress: row.delivery_address, payment: row.payment_label, charged: Boolean(row.payment_session_id),
      status: row.status, isDemo: row.is_demo, active: isActiveOrder(row.status, row.created_at, now),
    }));
  });

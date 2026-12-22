import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { partnershipSchema } from "./partnership";

// Stores a restaurant's partnership application and emails it to the project's owner.
export const submitPartnership = createServerFn({ method: "POST" })
  .inputValidator((data) => partnershipSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("partner_applications").insert({
      id, owner_name: data.ownerName, contact_email: data.email, company_oib: data.oib, restaurant_name: data.restaurantName,
      headquarters_address: data.address, company_iban: data.iban, monthly_orders: data.monthlyOrders,
    });
    if (error) { console.error("partner application not stored", error.code); return { ok: false }; }
    if (data.website) return { ok: true }; // a bot: stored, not emailed
    const result = await notifyOwner(
      { subject: "Nova prijava restorana za partnerstvo", text: `Ime i prezime vlasnika: ${data.ownerName}\nE-adresa: ${data.email}\nOIB tvrtke: ${data.oib}\nNaziv restorana: ${data.restaurantName}\nAdresa sjedišta: ${data.address}\nIBAN tvrtke: ${data.iban}\nNarudžbi mjesečno: ${data.monthlyOrders}`, replyTo: data.email },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `partnership-${id}` },
    );
    console.log("owner notification", JSON.stringify({ sent: result.sent, reason: "reason" in result ? result.reason : undefined, message: "message" in result ? result.message : undefined }));
    return { ok: true };
  });

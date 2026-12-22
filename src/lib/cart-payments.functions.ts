import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { cartDetails, orderTotals, parseCart } from './cart';
import { requireDemoToken } from './demo-payments';
import { createStripeClient, getStripeErrorMessage, resolveOrCreateCustomer } from './stripe.server';

// Test payment for a demo-menu cart. Amounts come from the menu on the server; the caller sends only ids.
export const createCartTestPayment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ requestId: z.uuid(), language: z.enum(['hr', 'en']), mode: z.enum(['pickup', 'delivery']), cart: z.unknown() }).strict())
  .handler(async ({ context, data }) => {
    try {
      // Demo menus never reach a live charge: test build token and sandbox account only.
      requireDemoToken(import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN']);
      const details = cartDetails(parseCart(data.cart));
      if (!details) throw new Error('Cart is empty.');
      const staff = await context.supabase.from("user_roles").select("role").in("role", ["admin", "restaurant"]).limit(1);
      if (staff.error || staff.data.length > 0) return { error: "Ovaj račun ne može naručivati." };
      const frozen = await context.supabase.from("restaurants").select("id").eq("id", details.restaurant.id).eq("is_frozen", true).maybeSingle();
      if (frozen.error || frozen.data) return { error: "Restoran trenutačno ne prima narudžbe." };
      const totals = orderTotals(details, data.mode);
      const stripe = createStripeClient('sandbox');
      const customer = await resolveOrCreateCustomer(stripe, { userId: context.userId });
      const line = (name: string, cents: number) => ({ quantity: 1, price_data: { currency: 'eur', unit_amount: cents, product_data: { name } } });
      const session = await stripe.checkout.sessions.create({
        customer, mode: 'payment', ui_mode: 'embedded_page', locale: data.language,
        line_items: [
          ...details.lines.map((item) => line(`${item.quantity}× ${item.item.name}`, item.totalCents)),
          ...(totals.deliveryCents ? [line(data.language === 'en' ? 'Delivery' : 'Dostava', totals.deliveryCents)] : []),
        ],
        payment_method_types: ['card'], redirect_on_completion: 'never',
        payment_intent_data: { description: `Pokupi demo · ${details.restaurant.name}` },
        metadata: { userId: context.userId, purpose: 'pokupi_demo' },
      }, { idempotencyKey: `pokupi-cart-${context.userId}-${data.requestId}` });
      if (session.livemode || !session.client_secret || session.amount_total !== totals.totalCents) throw new Error('Invalid demo checkout.');
      return { clientSecret: session.client_secret, sessionId: session.id };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });

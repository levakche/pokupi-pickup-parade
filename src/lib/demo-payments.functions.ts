import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { demoPriceId, verifiedDemoPayment } from './demo-payments';
import { createStripeClient, getStripeErrorMessage, resolveOrCreateCustomer } from './stripe.server';

export const createDemoPayment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ requestId: z.uuid(), language: z.enum(['hr', 'en']) }).strict())
  .handler(async ({ context, data }) => {
    try {
      // Deliberately no caller-controlled environment, price, amount or customer.
      const stripe = createStripeClient('sandbox');
      const prices = await stripe.prices.list({ lookup_keys: [demoPriceId], active: true, limit: 1 });
      const price = prices.data[0];
      if (!price || price.livemode || price.currency !== 'eur' || price.unit_amount !== 950 || price.type !== 'one_time') throw new Error('Invalid demo price.');
      const product = await stripe.products.retrieve(typeof price.product === 'string' ? price.product : price.product.id);
      const customer = await resolveOrCreateCustomer(stripe, { userId: context.userId });
      const session = await stripe.checkout.sessions.create({
        customer, mode: 'payment', ui_mode: 'embedded_page', locale: data.language,
        line_items: [{ price: price.id, quantity: 1 }],
        payment_method_types: ['card'], redirect_on_completion: 'never',
        payment_intent_data: { description: product.name },
        metadata: { userId: context.userId, purpose: 'pokupi_demo' },
      }, { idempotencyKey: `pokupi-demo-${context.userId}-${data.requestId}` });
      if (session.livemode || !session.client_secret) throw new Error('Invalid demo checkout.');
      return { clientSecret: session.client_secret, sessionId: session.id };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });
export const verifyDemoPayment = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionId: z.string().regex(/^cs_test_[a-zA-Z0-9]+$/) }).strict())
  .handler(async ({ context, data }) => {
    try {
      const session = await createStripeClient('sandbox').checkout.sessions.retrieve(data.sessionId);
      return { paid: verifiedDemoPayment(session, context.userId) };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });

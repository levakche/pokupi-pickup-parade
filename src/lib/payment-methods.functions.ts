import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type Stripe from 'stripe';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { cleanNickname, ownedBy, paymentsEnvFromToken, publicPaymentError, type PaymentMethodsState, type SavedCard, type Wallet } from './payment-methods';
import { createStripeClient, getStripeErrorMessage, resolveOrCreateCustomer } from './stripe.server';

type Failure = { error: string };
const client = () => createStripeClient(paymentsEnvFromToken(import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN']));
function failure(error: unknown): Failure {
  const message = getStripeErrorMessage(error);
  console.error('[payment-methods]', message);
  return { error: publicPaymentError(message) };
}
function toCard(method: Stripe.PaymentMethod): SavedCard | null {
  if (!method.card) return null;
  return { id: method.id, brand: method.card.brand, last4: method.card.last4, expMonth: method.card.exp_month, expYear: method.card.exp_year, nickname: method.metadata?.['nickname'] ?? '' };
}
async function customersOf(stripe: Stripe, userId: string) {
  if (!/^[a-zA-Z0-9_-]+$/.test(userId)) throw new Error('Invalid user.');
  const found = await stripe.customers.search({ query: `metadata['userId']:'${userId}'`, limit: 5 });
  return found.data;
}

export const listPaymentMethods = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PaymentMethodsState | Failure> => {
    try {
      const stripe = client();
      const customers = await customersOf(stripe, context.userId);
      const cards: SavedCard[] = [];
      for (const customer of customers) {
        const methods = await stripe.paymentMethods.list({ customer: customer.id, type: 'card', limit: 20 });
        for (const method of methods.data) { const card = toCard(method); if (card) cards.push(card); }
      }
      return { cards, applePay: customers.some((customer) => customer.metadata?.['applePay'] === 'true'), googlePay: customers.some((customer) => customer.metadata?.['googlePay'] === 'true') };
    } catch (error) { return failure(error); }
  });

export const startCardSetup = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ clientSecret: string } | Failure> => {
    try {
      const stripe = client();
      const customer = await resolveOrCreateCustomer(stripe, { userId: context.userId });
      const intent = await stripe.setupIntents.create({ customer, payment_method_types: ['card'], usage: 'off_session', metadata: { userId: context.userId } });
      if (!intent.client_secret) throw new Error('Card setup could not be started.');
      return { clientSecret: intent.client_secret };
    } catch (error) { return failure(error); }
  });

export const finishCardSetup = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ setupIntentId: z.string().regex(/^seti_[a-zA-Z0-9]+$/), nickname: z.string().max(80).optional() }).strict())
  .handler(async ({ context, data }): Promise<{ card: SavedCard; duplicate: boolean } | Failure> => {
    try {
      const stripe = client();
      const intent = await stripe.setupIntents.retrieve(data.setupIntentId, { expand: ['payment_method'] });
      const method = intent.payment_method;
      if (!ownedBy(intent.metadata, context.userId) || intent.status !== 'succeeded' || !method || typeof method === 'string' || !method.card || typeof intent.customer !== 'string') throw new Error('Card was not confirmed.');
      const others = await stripe.paymentMethods.list({ customer: intent.customer, type: 'card', limit: 20 });
      const twin = others.data.find((other) => other.id !== method.id && other.card?.fingerprint && other.card.fingerprint === method.card?.fingerprint);
      if (twin) {
        await stripe.paymentMethods.detach(method.id);
        const card = toCard(twin);
        if (!card) throw new Error('Card was not confirmed.');
        return { card, duplicate: true };
      }
      const nickname = cleanNickname(data.nickname);
      const saved = nickname ? await stripe.paymentMethods.update(method.id, { metadata: { nickname } }) : method;
      const card = toCard(saved);
      if (!card) throw new Error('Card was not confirmed.');
      return { card, duplicate: false };
    } catch (error) { return failure(error); }
  });

export const removeSavedCard = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().regex(/^pm_[a-zA-Z0-9]+$/) }).strict())
  .handler(async ({ context, data }): Promise<{ removed: string } | Failure> => {
    try {
      const stripe = client();
      const method = await stripe.paymentMethods.retrieve(data.id);
      const customerId = typeof method.customer === 'string' ? method.customer : method.customer?.id;
      if (!customerId) throw new Error('Card not found.');
      const customer = await stripe.customers.retrieve(customerId);
      if (customer.deleted || !ownedBy(customer.metadata, context.userId)) throw new Error('Card not found.');
      await stripe.paymentMethods.detach(method.id);
      return { removed: method.id };
    } catch (error) { return failure(error); }
  });

export const setApplePay = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ enabled: z.boolean(), wallet: z.enum(['apple_pay', 'google_pay']) }).strict())
  .handler(async ({ context, data }): Promise<{ wallet: Wallet; enabled: boolean } | Failure> => {
    try {
      const stripe = client();
      const existing = await customersOf(stripe, context.userId);
      const ids = existing.length ? existing.map((customer) => customer.id) : [await resolveOrCreateCustomer(stripe, { userId: context.userId })];
      for (const id of ids) await stripe.customers.update(id, { metadata: { [data.wallet === 'apple_pay' ? 'applePay' : 'googlePay']: data.enabled ? 'true' : 'false' } });
      return { wallet: data.wallet, enabled: data.enabled };
    } catch (error) { return failure(error); }
  });

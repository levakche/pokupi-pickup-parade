// Client-safe rules for saved payment methods.
export type PaymentsEnv = 'sandbox' | 'live';
export type SavedCard = { id: string; brand: string; last4: string; expMonth: number; expYear: number; nickname: string };
export type PaymentMethodsState = { cards: SavedCard[]; applePay: boolean };

// The environment comes from the token baked into the build, never from a caller.
export function paymentsEnvFromToken(token: string | undefined): PaymentsEnv {
  if (token?.startsWith('pk_test_')) return 'sandbox';
  if (token?.startsWith('pk_live_')) return 'live';
  throw new Error('Payments are not configured for this build.');
}

// A saved card may only be read, labelled or removed by the user it was created for.
export function ownedBy(metadata: Record<string, string> | null | undefined, userId: string): boolean {
  return Boolean(userId) && metadata?.['userId'] === userId;
}

// The app never names its payment provider to customers.
export function publicPaymentError(message: string): string {
  return message.replace(/\s*\([^)]*\)\s*$/, '').replace(/stripe/gi, 'payment provider');
}

export function cardExpiry(card: Pick<SavedCard, 'expMonth' | 'expYear'>): string {
  return `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}`;
}

export function cleanNickname(value: string | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
}

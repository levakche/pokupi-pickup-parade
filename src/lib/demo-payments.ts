// Demo prices must never enter a live checkout, regardless of where the app runs.
export function requireDemoToken(token: string | undefined): string {
  if (!token?.startsWith('pk_test_')) throw new Error('Demo checkout requires a Stripe test token.');
  return token;
}
export const demoPriceId = 'pokupi_demo_margherita_onetime';
export function verifiedDemoPayment(session: { livemode: boolean; metadata: Record<string, string> | null; payment_status: string; status: string | null }, userId: string): boolean {
  if (session.livemode || session.metadata?.['userId'] !== userId || session.metadata?.['purpose'] !== 'pokupi_demo') throw new Error('Invalid demo payment session.');
  return session.status === 'complete' && session.payment_status === 'paid';
}

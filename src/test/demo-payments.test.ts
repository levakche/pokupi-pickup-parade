import { describe, expect, it } from 'vitest';
import { requireDemoToken, verifiedDemoPayment } from '@/lib/demo-payments';
describe('Demo payment safety', () => {
  it('rejects a live token instead of charging demo menus', () => { expect(() => requireDemoToken('pk_live_example')).toThrow(); });
  it('rejects missing configuration', () => { expect(() => requireDemoToken(undefined)).toThrow(); });
  it('allows only a sandbox token', () => { expect(requireDemoToken('pk_test_example')).toBe('pk_test_example'); });
  const session = { livemode: false, status: 'complete', payment_status: 'paid', metadata: { userId: 'owner', purpose: 'pokupi_demo' } };
  it('requires Stripe to confirm payment', () => { expect(verifiedDemoPayment({ ...session, payment_status: 'unpaid' }, 'owner')).toBe(false); expect(verifiedDemoPayment(session, 'owner')).toBe(true); });
  it('rejects another user’s session', () => { expect(() => verifiedDemoPayment(session, 'another')).toThrow(); });
  it('rejects live sessions', () => { expect(() => verifiedDemoPayment({ ...session, livemode: true }, 'owner')).toThrow(); });
});

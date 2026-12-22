import { describe, expect, it } from 'vitest';
import { cardExpiry, cleanNickname, ownedBy, paymentsEnvFromToken, publicPaymentError } from '@/lib/payment-methods';
describe('Saved payment methods', () => {
  it('takes the environment only from the build token', () => {
    expect(paymentsEnvFromToken('pk_test_x')).toBe('sandbox');
    expect(paymentsEnvFromToken('pk_live_x')).toBe('live');
    expect(() => paymentsEnvFromToken(undefined)).toThrow();
    expect(() => paymentsEnvFromToken('sk_live_x')).toThrow();
  });
  it('lets only the owner touch a saved card', () => {
    expect(ownedBy({ userId: 'owner' }, 'owner')).toBe(true);
    expect(ownedBy({ userId: 'owner' }, 'other')).toBe(false);
    expect(ownedBy(null, 'owner')).toBe(false);
    expect(ownedBy({}, '')).toBe(false);
  });
  it('never names the payment provider in customer messages', () => {
    expect(publicPaymentError('Your card was declined by Stripe. (card_error, card_declined, req_1)')).toBe('Your card was declined by payment provider.');
  });
  it('formats expiry and trims the nickname', () => {
    expect(cardExpiry({ expMonth: 7, expYear: 2030 })).toBe('07/30');
    expect(cleanNickname('  poslovna   kartica ')).toBe('poslovna kartica');
    expect(cleanNickname('x'.repeat(60))).toHaveLength(40);
  });
});

import { deviceWallet } from "@/lib/payment-methods";
describe("Device wallet", () => {
  it("offers Apple Pay on Apple devices and Google Pay on Samsung and other devices", () => {
    expect(deviceWallet(true)).toBe("apple_pay");
    expect(deviceWallet(false)).toBe("google_pay");
  });
});

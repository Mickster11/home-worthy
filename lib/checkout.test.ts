import { describe, it, expect } from 'vitest';
import { computeTargetShipDate, validateCheckoutInput, type CheckoutInput } from './checkout';

describe('computeTargetShipDate (pure, no DB)', () => {
  const today = new Date('2026-11-27T00:00:00.000Z');

  it('is today for an all-available-now cart', () => {
    const result = computeTargetShipDate([{ availabilityType: 'AVAILABLE_NOW', leadTimeDays: null }], 7, today);
    expect(result.toISOString().slice(0, 10)).toBe('2026-11-27');
  });

  it("uses a made-to-order item's explicit lead time", () => {
    const result = computeTargetShipDate([{ availabilityType: 'MADE_TO_ORDER', leadTimeDays: 14 }], 7, today);
    expect(result.toISOString().slice(0, 10)).toBe('2026-12-11');
  });

  it('uses the longest lead time among several made-to-order items', () => {
    const result = computeTargetShipDate(
      [
        { availabilityType: 'MADE_TO_ORDER', leadTimeDays: 7 },
        { availabilityType: 'MADE_TO_ORDER', leadTimeDays: 14 },
        { availabilityType: 'AVAILABLE_NOW', leadTimeDays: null },
      ],
      7,
      today,
    );
    expect(result.toISOString().slice(0, 10)).toBe('2026-12-11');
  });

  it('falls back to the default lead time when a made-to-order item has none set', () => {
    const result = computeTargetShipDate([{ availabilityType: 'MADE_TO_ORDER', leadTimeDays: null }], 10, today);
    expect(result.toISOString().slice(0, 10)).toBe('2026-12-07');
  });
});

describe('validateCheckoutInput (pure, no DB)', () => {
  const valid: CheckoutInput = {
    items: [{ variantId: 'v1', quantity: 1 }],
    customerName: 'Maria Santos',
    customerEmail: 'maria@example.com',
    customerPhone: '09171234567',
    deliveryMethod: 'PICKUP',
    privacyConsent: true,
    marketingConsent: false,
  };

  it('accepts a valid input', () => {
    expect(validateCheckoutInput(valid)).toBeNull();
  });

  it('rejects a negative quantity (would otherwise increment stock via decrement: -n)', () => {
    expect(validateCheckoutInput({ ...valid, items: [{ variantId: 'v1', quantity: -5 }] })).not.toBeNull();
  });

  it('rejects a zero quantity', () => {
    expect(validateCheckoutInput({ ...valid, items: [{ variantId: 'v1', quantity: 0 }] })).not.toBeNull();
  });

  it('rejects a non-integer quantity', () => {
    expect(validateCheckoutInput({ ...valid, items: [{ variantId: 'v1', quantity: 1.5 }] })).not.toBeNull();
  });

  it('rejects a quantity above the per-line cap', () => {
    expect(validateCheckoutInput({ ...valid, items: [{ variantId: 'v1', quantity: 1000 }] })).not.toBeNull();
  });

  it('rejects an empty cart', () => {
    expect(validateCheckoutInput({ ...valid, items: [] })).not.toBeNull();
  });

  it('rejects a duplicate variant id across two lines', () => {
    expect(
      validateCheckoutInput({
        ...valid,
        items: [
          { variantId: 'v1', quantity: 1 },
          { variantId: 'v1', quantity: 2 },
        ],
      }),
    ).not.toBeNull();
  });

  it('rejects a blank name', () => {
    expect(validateCheckoutInput({ ...valid, customerName: '   ' })).not.toBeNull();
  });

  it('rejects an invalid email', () => {
    expect(validateCheckoutInput({ ...valid, customerEmail: 'not-an-email' })).not.toBeNull();
  });

  it('rejects a blank phone number', () => {
    expect(validateCheckoutInput({ ...valid, customerPhone: '' })).not.toBeNull();
  });

  it('rejects Lalamove delivery with no city or province', () => {
    expect(validateCheckoutInput({ ...valid, deliveryMethod: 'LALAMOVE_BUYER_PAYS' })).not.toBeNull();
  });

  it('accepts Lalamove delivery with a city and province', () => {
    expect(
      validateCheckoutInput({
        ...valid,
        deliveryMethod: 'LALAMOVE_BUYER_PAYS',
        deliveryCity: 'Calamba',
        deliveryProvince: 'Laguna',
      }),
    ).toBeNull();
  });

  it('rejects when privacyConsent is false', () => {
    expect(validateCheckoutInput({ ...valid, privacyConsent: false })).not.toBeNull();
  });
});

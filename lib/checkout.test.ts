import { describe, it, expect } from 'vitest';
import { computeTargetShipDate } from './checkout';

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

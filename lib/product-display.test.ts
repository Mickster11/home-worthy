import { describe, it, expect } from 'vitest';
import { getBadge, getAvailabilityLine, formatDimensions, formatIndoorOutdoor, isSoldOut } from './product-display';
import type { ProductSummary } from './catalog';

const base: ProductSummary = {
  slug: 'raw-finish-jar-small',
  name: 'Raw-Finish Jar, Small',
  availabilityType: 'AVAILABLE_NOW',
  leadTimeDays: null,
  images: [],
  variants: [{ id: 'v1', stock: 1, priceCentavos: 98000 }],
};

describe('getBadge', () => {
  it('returns "Sold out" for an available-now product with no stock', () => {
    expect(getBadge({ ...base, variants: [{ id: 'v1', stock: 0, priceCentavos: 98000 }] })?.label).toBe('Sold out');
  });

  it('returns "One of a kind" for a single stock-1 variant', () => {
    expect(getBadge(base)?.label).toBe('One of a kind');
  });

  it('returns null when neither condition applies', () => {
    expect(getBadge({ ...base, variants: [{ id: 'v1', stock: 5, priceCentavos: 98000 }] })).toBeNull();
  });
});

describe('getAvailabilityLine', () => {
  it('renders the available-now line', () => {
    expect(getAvailabilityLine(base, 7)).toMatch(/Available now/);
  });

  it('falls back to the default lead time', () => {
    const madeToOrder: ProductSummary = { ...base, availabilityType: 'MADE_TO_ORDER', leadTimeDays: null };
    expect(getAvailabilityLine(madeToOrder, 7)).toBe('Lead time: 1 week');
  });

  it('uses the product-specific lead time over the default', () => {
    const madeToOrder: ProductSummary = { ...base, availabilityType: 'MADE_TO_ORDER', leadTimeDays: 14 };
    expect(getAvailabilityLine(madeToOrder, 7)).toBe('Lead time: 2 weeks');
  });

  it('says "Sold out" for an available-now product with no stock, not "Available now"', () => {
    const soldOut: ProductSummary = { ...base, variants: [{ id: 'v1', stock: 0, priceCentavos: 98000 }] };
    expect(getAvailabilityLine(soldOut, 7)).toBe('Sold out');
  });
});

describe('isSoldOut', () => {
  it('is true for an available-now product with zero total stock', () => {
    expect(isSoldOut({ ...base, variants: [{ id: 'v1', stock: 0, priceCentavos: 98000 }] })).toBe(true);
  });

  it('is false for an available-now product with stock', () => {
    expect(isSoldOut(base)).toBe(false);
  });

  it('is false for a made-to-order product even with zero stock', () => {
    expect(
      isSoldOut({ ...base, availabilityType: 'MADE_TO_ORDER', variants: [{ id: 'v1', stock: 0, priceCentavos: 98000 }] }),
    ).toBe(false);
  });
});

describe('formatDimensions', () => {
  it('joins height, width and opening diameter when all are present', () => {
    expect(formatDimensions({ heightCm: 38, widthCm: 22, openingDiameterCm: 18 })).toBe(
      '38 × 22 cm, 18 cm opening',
    );
  });

  it('omits a missing dimension instead of printing "null"', () => {
    expect(formatDimensions({ heightCm: 26, widthCm: 16, openingDiameterCm: null })).toBe('26 × 16 cm');
  });

  it('returns null when no dimensions are set', () => {
    expect(formatDimensions({ heightCm: null, widthCm: null, openingDiameterCm: null })).toBeNull();
  });
});

describe('formatIndoorOutdoor', () => {
  it('renders BOTH as "Indoor/Outdoor"', () => {
    expect(formatIndoorOutdoor('BOTH')).toBe('Indoor/Outdoor');
  });

  it('renders INDOOR as "Indoor"', () => {
    expect(formatIndoorOutdoor('INDOOR')).toBe('Indoor');
  });

  it('returns null for null', () => {
    expect(formatIndoorOutdoor(null)).toBeNull();
  });
});

import { describe, it, expect } from 'vitest';
import { buildSeedData } from './seed-data';

describe('buildSeedData', () => {
  it('includes both Home Worthy and Casa Casera as real brand rows', () => {
    const { brands } = buildSeedData();
    expect(brands.map((b) => b.slug)).toEqual(expect.arrayContaining(['home-worthy', 'casa-casera']));
    expect(brands.find((b) => b.slug === 'casa-casera')?.accentColor).toBe('#2E4A1F');
  });

  it('never includes an Urns collection or product', () => {
    const { collections, products } = buildSeedData();
    expect(collections.some((c) => c.slug === 'urns' || /\burns?\b/i.test(c.name))).toBe(false);
    expect(products.some((p) => /\burns?\b/i.test(p.name))).toBe(false);
  });

  it('includes at least one available-now and one made-to-order product', () => {
    const { products } = buildSeedData();
    expect(products.some((p) => p.availabilityType === 'AVAILABLE_NOW')).toBe(true);
    expect(products.some((p) => p.availabilityType === 'MADE_TO_ORDER')).toBe(true);
  });

  it('lets a made-to-order product fall back to the global default lead time', () => {
    const { products } = buildSeedData();
    const fallback = products.find(
      (p) => p.availabilityType === 'MADE_TO_ORDER' && p.leadTimeDays === null,
    );
    expect(fallback).toBeDefined();
  });

  it('includes a one-of-a-kind product with a single variant at stock 1', () => {
    const { products } = buildSeedData();
    const oneOfAKind = products.find((p) => p.variants.length === 1 && p.variants[0].stock === 1);
    expect(oneOfAKind).toBeDefined();
  });

  it('places every product in a real, non-urn collection', () => {
    const { collections, products } = buildSeedData();
    const collectionSlugs = new Set(collections.map((c) => c.slug));
    for (const product of products) {
      for (const slug of product.collectionSlugs) {
        expect(collectionSlugs.has(slug)).toBe(true);
      }
    }
  });

  it('gives every product real care, material and indoor/outdoor data', () => {
    const { products } = buildSeedData();
    for (const product of products) {
      expect(product.material).toBeTruthy();
      expect(product.careInstructions).toBeTruthy();
      expect(['INDOOR', 'OUTDOOR', 'BOTH']).toContain(product.indoorOutdoor);
    }
  });

  it('includes one active demo affiliate code', () => {
    const { affiliates } = buildSeedData();
    const demo = affiliates.find((a) => a.code === 'WELCOME5');
    expect(demo).toMatchObject({ discountPercent: 5, active: true });
  });
});

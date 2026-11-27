import { describe, it, expect, afterAll } from 'vitest';
import {
  buildShopQueryArgs,
  listProducts,
  getProductBySlug,
  getDefaultLeadTimeDays,
  getCollections,
  getBrandBySlug,
  getFeaturedProducts,
} from './catalog';
import { prisma } from './prisma';

describe('buildShopQueryArgs (pure, no DB)', () => {
  it('filters to ACTIVE, non-deleted products by default', () => {
    const args = buildShopQueryArgs({});
    expect(args.where).toMatchObject({ status: 'ACTIVE', deletedAt: null });
  });

  it('filters by collection slug', () => {
    const args = buildShopQueryArgs({ collectionSlug: 'jars' });
    expect(args.where?.collections).toMatchObject({ some: { collection: { slug: 'jars' } } });
  });

  it('filters by availability', () => {
    const args = buildShopQueryArgs({ availability: 'made_to_order' });
    expect(args.where?.availabilityType).toBe('MADE_TO_ORDER');
  });

  it('matches search against the product name, case-insensitively', () => {
    const args = buildShopQueryArgs({ search: 'vase' });
    expect(args.where?.name).toMatchObject({ contains: 'vase', mode: 'insensitive' });
  });

  it('sorts newest by createdAt desc', () => {
    expect(buildShopQueryArgs({ sort: 'newest' }).orderBy).toMatchObject({ createdAt: 'desc' });
  });

  it('defaults to featured (createdAt desc) when no sort is given', () => {
    expect(buildShopQueryArgs({}).orderBy).toMatchObject({ createdAt: 'desc' });
  });
});

describe('listProducts (integration, live database)', () => {
  it('returns only active products, and never anything named with the word "urn"', async () => {
    const products = await listProducts({});
    expect(products.length).toBeGreaterThan(0);
    expect(products.some((p) => /\burns?\b/i.test(p.name))).toBe(false);
  });

  it('filters by collection', async () => {
    const products = await listProducts({ collectionSlug: 'jars' });
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((p) => p.name.length > 0)).toBe(true);
  });

  it('includes each variant\'s id, so the cart can reference one unambiguously', async () => {
    const products = await listProducts({});
    for (const product of products) {
      for (const variant of product.variants) {
        expect(typeof variant.id).toBe('string');
        expect(variant.id.length).toBeGreaterThan(0);
      }
    }
  });

  it('matches a search term against the product name', async () => {
    const products = await listProducts({ search: 'vase' });
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((p) => /vase/i.test(p.name))).toBe(true);
  });

  it('sorts by price ascending and descending', async () => {
    const minPrice = (p: { variants: { priceCentavos: number }[] }) =>
      Math.min(...p.variants.map((v) => v.priceCentavos));

    const ascending = await listProducts({ sort: 'price_asc' });
    for (let i = 1; i < ascending.length; i++) {
      expect(minPrice(ascending[i])).toBeGreaterThanOrEqual(minPrice(ascending[i - 1]));
    }

    const descending = await listProducts({ sort: 'price_desc' });
    for (let i = 1; i < descending.length; i++) {
      expect(minPrice(descending[i])).toBeLessThanOrEqual(minPrice(descending[i - 1]));
    }
  });
});

describe('getProductBySlug (integration, live database)', () => {
  it('returns null for an unknown slug', async () => {
    expect(await getProductBySlug('does-not-exist')).toBeNull();
  });

  it('returns the product with its images and variants for a real slug', async () => {
    const product = await getProductBySlug('raw-finish-jar-small');
    expect(product?.name).toBe('Raw-Finish Jar, Small');
    expect(product?.variants.length).toBeGreaterThan(0);
    expect(product?.images.length).toBeGreaterThan(0);
    expect(typeof product?.variants[0].id).toBe('string');
  });

  it('returns null for a DRAFT product (not yet published)', async () => {
    const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: 'casa-casera' } });
    const draft = await prisma.product.create({
      data: {
        slug: 'test-draft-product-not-public',
        name: 'Test Draft Product',
        brandId: brand.id,
        availabilityType: 'AVAILABLE_NOW',
        status: 'DRAFT',
      },
    });
    try {
      expect(await getProductBySlug(draft.slug)).toBeNull();
    } finally {
      await prisma.product.delete({ where: { id: draft.id } });
    }
  });

  it('returns null for a soft-deleted product', async () => {
    const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: 'casa-casera' } });
    const deleted = await prisma.product.create({
      data: {
        slug: 'test-deleted-product-not-public',
        name: 'Test Deleted Product',
        brandId: brand.id,
        availabilityType: 'AVAILABLE_NOW',
        status: 'ACTIVE',
        deletedAt: new Date(),
      },
    });
    try {
      expect(await getProductBySlug(deleted.slug)).toBeNull();
    } finally {
      await prisma.product.delete({ where: { id: deleted.id } });
    }
  });
});

describe('getDefaultLeadTimeDays (integration, live database)', () => {
  it('reads the seeded setting', async () => {
    expect(await getDefaultLeadTimeDays()).toBe(7);
  });

  it('actually reads the setting value, not just a fallback that matches it', async () => {
    await prisma.setting.update({ where: { key: 'default_lead_time_days' }, data: { value: '10' } });
    try {
      expect(await getDefaultLeadTimeDays()).toBe(10);
    } finally {
      await prisma.setting.update({ where: { key: 'default_lead_time_days' }, data: { value: '7' } });
    }
  });

  it('falls back to 7 if the stored value is not a valid number', async () => {
    await prisma.setting.update({ where: { key: 'default_lead_time_days' }, data: { value: 'not-a-number' } });
    try {
      expect(await getDefaultLeadTimeDays()).toBe(7);
    } finally {
      await prisma.setting.update({ where: { key: 'default_lead_time_days' }, data: { value: '7' } });
    }
  });
});

describe('getCollections (integration, live database)', () => {
  it('returns the four seeded collections and never Urns', async () => {
    const collections = await getCollections();
    expect(collections.length).toBe(4);
    expect(collections.some((c) => /\burns?\b/i.test(c.name))).toBe(false);
  });
});

describe('getBrandBySlug (integration, live database)', () => {
  it('returns Casa Casera with its forest accent color', async () => {
    const brand = await getBrandBySlug('casa-casera');
    expect(brand?.accentColor).toBe('#2E4A1F');
  });

  it('returns null for an unknown brand', async () => {
    expect(await getBrandBySlug('does-not-exist')).toBeNull();
  });
});

describe('getFeaturedProducts (integration, live database)', () => {
  it('returns at most the requested number of products', async () => {
    const products = await getFeaturedProducts(3);
    expect(products.length).toBeLessThanOrEqual(3);
    expect(products.length).toBeGreaterThan(0);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

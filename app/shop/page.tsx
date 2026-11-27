import type { Metadata } from 'next';
import { getCollections, getDefaultLeadTimeDays, listProducts, type ShopQueryParams } from '@/lib/catalog';
import { ProductGrid } from '@/components/catalog/ProductGrid';
import { ShopFilters } from '@/components/catalog/ShopFilters';

export const metadata: Metadata = { title: 'Shop — Home Worthy' };

// This page reads live product data filtered by search params on every
// request, so it can't be prerendered under Next 16's Cache Components
// model (which requires `"use cache"` or a Suspense boundary by default).
// `instant = false` opts it into classic per-request dynamic rendering.
export const instant = false;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseShopQueryParams(raw: Record<string, string | string[] | undefined>): ShopQueryParams {
  const availability = firstValue(raw.availability);
  const sort = firstValue(raw.sort);
  return {
    collectionSlug: firstValue(raw.collection),
    availability: availability === 'available_now' || availability === 'made_to_order' ? availability : undefined,
    sort: sort === 'newest' || sort === 'price_asc' || sort === 'price_desc' || sort === 'featured' ? sort : undefined,
    search: firstValue(raw.search),
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseShopQueryParams(await searchParams);

  const [collections, defaultLeadTimeDays, products] = await Promise.all([
    getCollections(),
    getDefaultLeadTimeDays(),
    listProducts(params),
  ]);

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10">
      <h1 className="mb-6 font-serif text-3xl font-semibold text-hw-ink">Shop</h1>
      <div className="mb-8">
        <ShopFilters collections={collections} current={params} />
      </div>
      {products.length === 0 ? (
        <p className="text-hw-ink-soft">No products match those filters. Try clearing one of them.</p>
      ) : (
        <ProductGrid products={products} defaultLeadTimeDays={defaultLeadTimeDays} />
      )}
    </div>
  );
}

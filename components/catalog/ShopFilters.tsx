'use client';

import { useRouter, usePathname } from 'next/navigation';
import type { CollectionSummary, ShopQueryParams } from '@/lib/catalog';

type ShopFiltersProps = {
  collections: CollectionSummary[];
  current: ShopQueryParams;
};

const SORT_OPTIONS: { value: NonNullable<ShopQueryParams['sort']>; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

export function ShopFilters({ collections, current }: ShopFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  function navigate(next: ShopQueryParams) {
    const merged = { ...current, ...next };
    const query = new URLSearchParams();
    if (merged.collectionSlug) query.set('collection', merged.collectionSlug);
    if (merged.availability) query.set('availability', merged.availability);
    if (merged.sort) query.set('sort', merged.sort);
    if (merged.search) query.set('search', merged.search);
    const queryString = query.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Category
        <select
          aria-label="Category"
          value={current.collectionSlug ?? ''}
          onChange={(e) => navigate({ collectionSlug: e.target.value || undefined })}
          className="h-11 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
        >
          <option value="">All categories</option>
          {collections.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Availability
        <select
          aria-label="Availability"
          value={current.availability ?? ''}
          onChange={(e) =>
            navigate({ availability: (e.target.value || undefined) as ShopQueryParams['availability'] })
          }
          className="h-11 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
        >
          <option value="">Any availability</option>
          <option value="available_now">Available now</option>
          <option value="made_to_order">Made to order</option>
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Sort
        <select
          aria-label="Sort"
          value={current.sort ?? 'featured'}
          onChange={(e) => navigate({ sort: e.target.value as ShopQueryParams['sort'] })}
          className="h-11 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <form
        role="search"
        className="flex flex-col gap-1 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get('search');
          navigate({ search: typeof value === 'string' && value.trim() ? value.trim() : undefined });
        }}
      >
        Search
        <input
          type="search"
          name="search"
          aria-label="Search"
          defaultValue={current.search ?? ''}
          placeholder="Search products"
          className="h-11 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
        />
      </form>
    </div>
  );
}

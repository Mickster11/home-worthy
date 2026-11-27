import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCollections, getDefaultLeadTimeDays, listProducts } from '@/lib/catalog';
import { ProductGrid } from '@/components/catalog/ProductGrid';

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collections = await getCollections();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) {
    // Ruling: see the matching comment in app/products/[slug]/page.tsx —
    // Cache Components serves a 200 shell for unknown dynamic-segment slugs
    // even with `instant = false`; noindex keeps these out of search results.
    return { title: 'Collection not found — Home Worthy', robots: { index: false, follow: false } };
  }
  return { title: `${collection.name} — Home Worthy` };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [collections, defaultLeadTimeDays] = await Promise.all([getCollections(), getDefaultLeadTimeDays()]);
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  const products = await listProducts({ collectionSlug: slug });

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10">
      <h1 className="mb-8 font-serif text-3xl font-semibold text-hw-ink">{collection.name}</h1>
      {products.length === 0 ? (
        <p className="text-hw-ink-soft">No products in this collection yet.</p>
      ) : (
        <ProductGrid products={products} defaultLeadTimeDays={defaultLeadTimeDays} />
      )}
    </div>
  );
}

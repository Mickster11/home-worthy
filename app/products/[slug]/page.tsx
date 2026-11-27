import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getProductBySlug, getDefaultLeadTimeDays, listProducts } from '@/lib/catalog';
import {
  getBadge,
  getAvailabilityLine,
  formatDimensions,
  formatIndoorOutdoor,
  estimatedShipDate,
  isSoldOut,
} from '@/lib/product-display';
import { formatPHP } from '@/lib/money';
import { ProductGrid } from '@/components/catalog/ProductGrid';
import { VariantPicker } from '@/components/catalog/VariantPicker';
import { AddToCartButton } from '@/components/cart/AddToCartButton';

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    // Ruling: Next 16's Cache Components model serves a cached 200 shell for
    // dynamic-segment routes before the notFound() check resolves, even with
    // `instant = false` — `experimental_ppr`/`dynamic` route configs that
    // would disable this are explicitly rejected as incompatible with
    // cacheComponents. The page correctly renders not-found content; only
    // the HTTP status is wrong. noindex keeps it out of search results.
    return { title: 'Product not found — Home Worthy', robots: { index: false, follow: false } };
  }
  return { title: `${product.name} — Home Worthy` };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [product, defaultLeadTimeDays] = await Promise.all([getProductBySlug(slug), getDefaultLeadTimeDays()]);
  if (!product) notFound();

  const leadTimeDays = product.leadTimeDays ?? defaultLeadTimeDays;
  const badge = getBadge(product);
  const minPrice = Math.min(...product.variants.map((v) => v.priceCentavos));
  const dimensions = formatDimensions(product);
  const indoorOutdoor = formatIndoorOutdoor(product.indoorOutdoor);

  const primaryCollectionSlug = product.collections[0]?.slug;
  const related = primaryCollectionSlug
    ? (await listProducts({ collectionSlug: primaryCollectionSlug }))
        .filter((p) => p.slug !== product.slug)
        .slice(0, 4)
    : [];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10">
      <div className="flex flex-col gap-10 lg:flex-row">
        <div className="flex-1">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            {(product.images.length > 0 ? product.images : [{ url: '', altText: product.name }]).map(
              (image, index) => (
                <div
                  key={index}
                  className="relative flex aspect-[4/5] items-center justify-center border border-hw-sand bg-hw-linen"
                >
                  <span className="px-4 text-center text-sm text-hw-taupe">{image.altText}</span>
                </div>
              ),
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 lg:max-w-[440px]">
          <p className="text-sm text-hw-ink-soft">{product.brand.name}</p>
          <h1 className="font-serif text-3xl font-semibold text-hw-ink">{product.name}</h1>

          {badge && (
            <span
              className="w-fit rounded-[2px] px-2.5 py-1 text-[11px] uppercase tracking-wide text-hw-ivory"
              style={{ background: badge.color }}
            >
              {badge.label}
            </span>
          )}

          <p className="text-xl text-hw-ink">{formatPHP(minPrice)}</p>

          <div className="flex flex-col gap-1 border-y border-hw-sand py-4 text-sm">
            <span className="text-hw-ink">{getAvailabilityLine(product, defaultLeadTimeDays)}</span>
            {product.availabilityType === 'MADE_TO_ORDER' && (
              <span className="text-hw-taupe">
                Estimated ship date:{' '}
                {new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(
                  estimatedShipDate(leadTimeDays),
                )}
              </span>
            )}
          </div>

          <VariantPicker variants={product.variants.map((v, i) => ({ name: `Option ${i + 1}`, priceCentavos: v.priceCentavos }))} />

          <AddToCartButton
            variantId={product.variants[0].id}
            productSlug={product.slug}
            name={product.name}
            priceCentavos={minPrice}
            inStock={!isSoldOut(product)}
          />

          {product.description && <p className="text-sm text-hw-ink-soft">{product.description}</p>}

          <dl className="flex flex-col gap-1 text-sm text-hw-ink-soft">
            {dimensions && (
              <div className="flex gap-2">
                <dt className="text-hw-taupe">Dimensions:</dt>
                <dd>{dimensions}</dd>
              </div>
            )}
            {product.material && (
              <div className="flex gap-2">
                <dt className="text-hw-taupe">Material:</dt>
                <dd>{product.material}</dd>
              </div>
            )}
            {product.finish && (
              <div className="flex gap-2">
                <dt className="text-hw-taupe">Finish:</dt>
                <dd>{product.finish}</dd>
              </div>
            )}
            {product.drainageHole != null && (
              <div className="flex gap-2">
                <dt className="text-hw-taupe">Drainage hole:</dt>
                <dd>{product.drainageHole ? 'Yes' : 'No'}</dd>
              </div>
            )}
            {indoorOutdoor && (
              <div className="flex gap-2">
                <dt className="text-hw-taupe">Use:</dt>
                <dd>{indoorOutdoor}</dd>
              </div>
            )}
          </dl>

          {product.careInstructions && (
            <p className="text-sm text-hw-ink-soft">
              <span className="text-hw-taupe">Care: </span>
              {product.careInstructions}
            </p>
          )}

          <Link
            href={`/curation?product=${product.slug}`}
            className="w-fit border-b border-hw-ink text-sm text-hw-ink"
          >
            Not sure it&apos;ll fit your space? Request a curation
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-hw-ink">You may also like</h2>
          <ProductGrid products={related} defaultLeadTimeDays={defaultLeadTimeDays} />
        </section>
      )}
    </div>
  );
}

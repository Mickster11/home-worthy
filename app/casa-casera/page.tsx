import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getBrandBySlug, getDefaultLeadTimeDays, getFeaturedProducts } from '@/lib/catalog';
import { ProductGrid } from '@/components/catalog/ProductGrid';

export const instant = false;
export const metadata: Metadata = { title: 'Casa Casera by Home Worthy' };

export default async function CasaCaseraPage() {
  const brand = await getBrandBySlug('casa-casera');
  if (!brand) notFound();

  const [defaultLeadTimeDays, products] = await Promise.all([getDefaultLeadTimeDays(), getFeaturedProducts(8)]);

  return (
    <div>
      <section
        className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-5 py-16 text-center"
        style={{ background: 'var(--color-cc-cream)' }}
      >
        <h1 className="font-serif text-4xl font-semibold" style={{ color: brand.accentColor }}>
          {brand.name}
        </h1>
        <p className="max-w-[480px] text-hw-ink-soft">
          Every piece is created &amp; curated to add beauty to your HOME.
        </p>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 py-12">
        <h2 className="mb-8 font-serif text-2xl font-semibold text-hw-ink">Pot Drop</h2>
        <ProductGrid products={products} defaultLeadTimeDays={defaultLeadTimeDays} />
      </section>
    </div>
  );
}

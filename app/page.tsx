import Link from 'next/link';
import { getCollections, getDefaultLeadTimeDays, getFeaturedProducts } from '@/lib/catalog';
import { ProductGrid } from '@/components/catalog/ProductGrid';

export const instant = false;

export default async function HomePage() {
  const [collections, defaultLeadTimeDays, potDrop] = await Promise.all([
    getCollections(),
    getDefaultLeadTimeDays(),
    getFeaturedProducts(8),
  ]);

  return (
    <div>
      {/* Announcement bar */}
      <div className="bg-hw-ink py-2.5 text-center text-sm tracking-wide text-hw-ivory">
        Now at The Junction, Carmelray · Pickup or Lalamove delivery available
      </div>

      {/* Hero */}
      <section className="flex min-h-[72vh] items-center justify-center bg-hw-linen px-5 py-12 text-center">
        <div className="flex max-w-[640px] flex-col items-center gap-5">
          <p className="text-xs uppercase tracking-wide text-cc-forest">Casa Casera by Home Worthy</p>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-hw-ink">
            Every piece, created &amp; curated to add beauty to your home.
          </h1>
          <p className="max-w-[480px] text-hw-ink-soft">
            Handmade and curated pots, planters, jars and vases — proudly made in the Philippines.
          </p>
          <Link
            href="/casa-casera"
            className="inline-flex h-12 items-center justify-center rounded-[2px] px-7 text-sm tracking-wide text-hw-ivory"
            style={{ background: 'var(--color-cc-forest)' }}
          >
            Shop Casa Casera
          </Link>
        </div>
      </section>

      {/* Shop by category */}
      <section className="mx-auto max-w-[1360px] px-5 py-16">
        <h2 className="mb-8 text-center font-serif text-3xl font-semibold text-hw-ink">Shop by category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {collections.map((collection) => (
            <Link
              key={collection.slug}
              href={`/collections/${collection.slug}`}
              className="relative flex aspect-[4/5] items-end justify-center border border-hw-sand bg-hw-linen pb-5"
            >
              <span className="bg-hw-ivory px-3.5 py-1.5 text-sm uppercase tracking-wide text-hw-ink">
                {collection.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pot Drop */}
      <section className="mx-auto max-w-[1360px] px-5 pb-16">
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl font-semibold text-hw-ink">Pot Drop — new arrivals</h2>
          <Link href="/shop" className="border-b border-hw-ink text-sm tracking-wide">
            View all
          </Link>
        </div>
        <ProductGrid products={potDrop} defaultLeadTimeDays={defaultLeadTimeDays} />
      </section>

      {/* Curation teaser */}
      <section style={{ background: 'var(--color-cc-cream)' }}>
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-10 px-5 py-16">
          <div className="flex aspect-[4/3] flex-1 items-center justify-center border border-hw-sand bg-hw-linen" style={{ minWidth: 360 }}>
            <span className="text-sm text-hw-taupe">Curation gallery photo</span>
          </div>
          <div className="flex flex-1 flex-col gap-4" style={{ minWidth: 360, maxWidth: 460 }}>
            <p className="text-xs uppercase tracking-wide text-cc-forest">Curation service</p>
            <h2 className="font-serif text-2xl font-semibold text-hw-ink">Not sure it&apos;ll fit your space?</h2>
            <p className="text-sm text-hw-ink-soft">
              Our team picks or designs pieces to fit a specific area of your home — from a single
              corner to a full room.
            </p>
            <Link
              href="/curation"
              className="inline-flex h-12 w-fit items-center justify-center rounded-[2px] px-7 text-sm tracking-wide text-hw-ivory"
              style={{ background: 'var(--color-cc-forest)' }}
            >
              Request a curation
            </Link>
          </div>
        </div>
      </section>

      {/* Handmade story */}
      <section className="mx-auto flex max-w-[1360px] flex-wrap-reverse items-center gap-10 px-5 py-16">
        <div className="flex flex-1 flex-col gap-4" style={{ minWidth: 360, maxWidth: 460 }}>
          <h2 className="font-serif text-2xl font-semibold text-hw-ink">Handmade in the Philippines</h2>
          <p className="text-sm text-hw-ink-soft">
            Every piece passes through local hands before it reaches yours — shaped, fired and
            finished by Filipino makers we work with directly.
          </p>
        </div>
        <div className="flex aspect-[4/3] flex-1 items-center justify-center border border-hw-sand bg-hw-linen" style={{ minWidth: 360 }}>
          <span className="text-sm text-hw-taupe">Workshop photo</span>
        </div>
      </section>

      {/* Instagram grid */}
      <section className="bg-hw-linen px-5 py-16">
        <div className="mx-auto max-w-[1360px]">
          <h2 className="mb-2 text-center font-serif text-2xl font-semibold text-hw-ink">@casacaseraph</h2>
          <p className="mb-7 text-center text-sm text-hw-ink-soft">Follow along on Instagram</p>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <a
                key={n}
                href="https://instagram.com/casacaseraph"
                target="_blank"
                rel="noreferrer"
                className="flex aspect-square items-center justify-center border border-hw-sand text-xs"
                style={{ background: 'var(--color-cc-cream)', color: 'var(--color-cc-forest)' }}
              >
                IG photo {n}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

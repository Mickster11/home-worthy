import Link from 'next/link';
import { formatPHP } from '@/lib/money';
import { getBadge, getAvailabilityLine } from '@/lib/product-display';
import type { ProductSummary } from '@/lib/catalog';

type ProductCardProps = {
  product: ProductSummary;
  defaultLeadTimeDays: number;
};

export function ProductCard({ product, defaultLeadTimeDays }: ProductCardProps) {
  const minPrice = Math.min(...product.variants.map((v) => v.priceCentavos));
  const priceLabel = product.variants.length > 1 ? `from ${formatPHP(minPrice)}` : formatPHP(minPrice);
  const badge = getBadge(product);
  const image = product.images[0];

  return (
    <Link href={`/products/${product.slug}`} className="flex flex-col gap-2">
      <div className="relative aspect-[4/5] border border-hw-sand bg-hw-linen">
        {badge && (
          <span
            className="absolute left-2 top-2 rounded-[2px] px-2.5 py-1 text-[11px] uppercase tracking-wide text-hw-ivory"
            style={{ background: badge.color }}
          >
            {badge.label}
          </span>
        )}
        <span className="sr-only">{image?.altText ?? product.name}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-sm text-hw-ink">{product.name}</span>
        <span className="text-sm text-hw-ink-soft">{priceLabel}</span>
        <span className="text-xs text-hw-taupe">{getAvailabilityLine(product, defaultLeadTimeDays)}</span>
      </div>
    </Link>
  );
}

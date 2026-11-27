import Link from 'next/link';
import { formatPHP } from '@/lib/money';
import { leadTimeLabel } from '@/lib/lead-time';
import type { ProductSummary } from '@/lib/catalog';

type ProductCardProps = {
  product: ProductSummary;
  defaultLeadTimeDays: number;
};

type Badge = { label: string; color: string } | null;

function getBadge(product: ProductSummary): Badge {
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);

  if (product.availabilityType === 'AVAILABLE_NOW' && totalStock === 0) {
    return { label: 'Sold out', color: 'var(--color-state-error)' };
  }
  if (product.variants.length === 1 && product.variants[0].stock === 1) {
    return { label: 'One of a kind', color: 'var(--color-hw-ink-soft)' };
  }
  return null;
}

function getAvailabilityLine(product: ProductSummary, defaultLeadTimeDays: number): string {
  if (product.availabilityType === 'AVAILABLE_NOW') {
    return 'Available now · ready in 1–3 days';
  }
  return `Lead time: ${leadTimeLabel(product.leadTimeDays ?? defaultLeadTimeDays)}`;
}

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

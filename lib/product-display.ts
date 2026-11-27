import { leadTimeLabel } from './lead-time';
import type { ProductSummary } from './catalog';

export type Badge = { label: string; color: string } | null;

function totalStock(product: ProductSummary): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}

export function isSoldOut(product: ProductSummary): boolean {
  return product.availabilityType === 'AVAILABLE_NOW' && totalStock(product) === 0;
}

export function getBadge(product: ProductSummary): Badge {
  if (isSoldOut(product)) {
    return { label: 'Sold out', color: 'var(--color-state-error)' };
  }
  if (product.variants.length === 1 && product.variants[0].stock === 1) {
    return { label: 'One of a kind', color: 'var(--color-hw-ink-soft)' };
  }
  return null;
}

export function getAvailabilityLine(product: ProductSummary, defaultLeadTimeDays: number): string {
  if (isSoldOut(product)) {
    return 'Sold out';
  }
  if (product.availabilityType === 'AVAILABLE_NOW') {
    return 'Available now · ready in 1–3 days';
  }
  return `Lead time: ${leadTimeLabel(product.leadTimeDays ?? defaultLeadTimeDays)}`;
}

type Dimensions = { heightCm: number | null; widthCm: number | null; openingDiameterCm: number | null };

/** Joins the dimensions that are present; omits any that are null rather than printing "null". */
export function formatDimensions({ heightCm, widthCm, openingDiameterCm }: Dimensions): string | null {
  const parts: string[] = [];
  if (heightCm != null && widthCm != null) {
    parts.push(`${heightCm} × ${widthCm} cm`);
  } else if (heightCm != null) {
    parts.push(`${heightCm} cm tall`);
  } else if (widthCm != null) {
    parts.push(`${widthCm} cm wide`);
  }
  if (openingDiameterCm != null) {
    parts.push(`${openingDiameterCm} cm opening`);
  }
  return parts.length > 0 ? parts.join(', ') : null;
}

export function formatIndoorOutdoor(value: 'INDOOR' | 'OUTDOOR' | 'BOTH' | null): string | null {
  if (value === 'BOTH') return 'Indoor/Outdoor';
  if (value === 'INDOOR') return 'Indoor';
  if (value === 'OUTDOOR') return 'Outdoor';
  return null;
}

/** Returns the estimated ship date for a made-to-order product, computed from today. */
export function estimatedShipDate(leadTimeDays: number, from: Date = new Date()): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + leadTimeDays);
  return date;
}

import { estimatedShipDate } from './product-display';

export type CheckoutItemInput = { variantId: string; quantity: number };

export type CheckoutInput = {
  items: CheckoutItemInput[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryMethod: 'PICKUP' | 'LALAMOVE_BUYER_PAYS';
  deliveryCity?: string;
  deliveryProvince?: string;
  affiliateCode?: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
};

export type CheckoutResult = { ok: true; publicId: string; orderNumber: string } | { ok: false; error: string };

/** Pure: the longest lead time among made-to-order items; today for an all-available-now cart. No DB access. */
export function computeTargetShipDate(
  items: { availabilityType: 'AVAILABLE_NOW' | 'MADE_TO_ORDER'; leadTimeDays: number | null }[],
  defaultLeadTimeDays: number,
  from: Date = new Date(),
): Date {
  const madeToOrderLeadTimes = items
    .filter((item) => item.availabilityType === 'MADE_TO_ORDER')
    .map((item) => item.leadTimeDays ?? defaultLeadTimeDays);
  const longestLeadTime = madeToOrderLeadTimes.length > 0 ? Math.max(...madeToOrderLeadTimes) : 0;
  return estimatedShipDate(longestLeadTime, from);
}

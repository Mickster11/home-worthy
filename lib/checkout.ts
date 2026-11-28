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

const MAX_QUANTITY_PER_LINE = 100;

/**
 * Pure: validates everything a Server Action can't trust a client to have
 * enforced client-side (HTML `required`/`min` attributes are not a security
 * boundary). Returns an error message, or null when the input is valid.
 * No DB access — doesn't check whether a variant/affiliate actually exists,
 * only the shape of what the client sent.
 */
export function validateCheckoutInput(input: CheckoutInput): string | null {
  if (input.items.length === 0) {
    return 'Your cart is empty.';
  }

  const seenVariantIds = new Set<string>();
  for (const item of input.items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY_PER_LINE) {
      return 'One of the items in your cart has an invalid quantity.';
    }
    if (seenVariantIds.has(item.variantId)) {
      return 'Your cart has a duplicate item. Please refresh your cart and try again.';
    }
    seenVariantIds.add(item.variantId);
  }

  if (!input.customerName.trim()) {
    return 'Please enter your full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())) {
    return 'Please enter a valid email address.';
  }
  if (!input.customerPhone.trim()) {
    return 'Please enter your mobile number.';
  }

  if (input.deliveryMethod === 'LALAMOVE_BUYER_PAYS') {
    if (!input.deliveryCity?.trim() || !input.deliveryProvince?.trim()) {
      return 'Please enter your city and province for Lalamove delivery.';
    }
  }

  if (!input.privacyConsent) {
    return 'You must agree to the Privacy Notice to place an order.';
  }

  return null;
}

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

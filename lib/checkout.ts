import { prisma } from './prisma';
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

class CheckoutError extends Error {}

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

/**
 * Server Action: re-fetches live price/stock for every line (never trusts the
 * client's cached cart), reserves stock for available-now items inside a
 * transaction, and creates the order. Made-to-order items are never
 * stock-gated here — the business doesn't hold inventory for them ahead of
 * an order, so quantity ordered against them isn't checked against stock.
 */
export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  'use server';

  if (!input.privacyConsent) {
    return { ok: false, error: 'You must agree to the Privacy Notice to place an order.' };
  }
  if (input.items.length === 0) {
    return { ok: false, error: 'Your cart is empty.' };
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const defaultSetting = await tx.setting.findUnique({ where: { key: 'default_lead_time_days' } });
      const parsedDefault = defaultSetting ? Number(defaultSetting.value) : NaN;
      const defaultLeadTimeDays = Number.isFinite(parsedDefault) ? parsedDefault : 7;

      const orderItemsData: {
        productId: string;
        variantId: string;
        productName: string;
        variantName: string;
        priceCentavos: number;
        quantity: number;
      }[] = [];
      const shipDateInputs: { availabilityType: 'AVAILABLE_NOW' | 'MADE_TO_ORDER'; leadTimeDays: number | null }[] = [];
      let subtotalCentavos = 0;

      for (const line of input.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: line.variantId },
          include: { product: true },
        });

        if (!variant || variant.product.status !== 'ACTIVE' || variant.product.deletedAt) {
          throw new CheckoutError('One of the items in your cart is no longer available.');
        }

        if (variant.product.availabilityType === 'AVAILABLE_NOW') {
          const updated = await tx.productVariant.updateMany({
            where: { id: variant.id, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          });
          if (updated.count !== 1) {
            throw new CheckoutError(`"${variant.product.name}" no longer has enough stock for that quantity.`);
          }
        }

        subtotalCentavos += variant.priceCentavos * line.quantity;
        orderItemsData.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          variantName: variant.name,
          priceCentavos: variant.priceCentavos,
          quantity: line.quantity,
        });
        shipDateInputs.push({
          availabilityType: variant.product.availabilityType,
          leadTimeDays: variant.product.leadTimeDays,
        });
      }

      let affiliateId: string | null = null;
      let discountCentavos = 0;
      if (input.affiliateCode) {
        const affiliate = await tx.affiliate.findFirst({
          where: { code: { equals: input.affiliateCode, mode: 'insensitive' }, active: true },
        });
        if (affiliate) {
          affiliateId = affiliate.id;
          discountCentavos = Math.round((subtotalCentavos * affiliate.discountPercent) / 100);
        }
      }

      const totalCentavos = subtotalCentavos - discountCentavos;
      const targetShipDate = computeTargetShipDate(shipDateInputs, defaultLeadTimeDays);

      const year = new Date().getFullYear();
      const sequence = await tx.orderSequence.upsert({
        where: { year },
        update: { lastNumber: { increment: 1 } },
        create: { year, lastNumber: 1 },
      });
      const orderNumber = `HW-${year}-${String(sequence.lastNumber).padStart(5, '0')}`;
      const publicId = crypto.randomUUID();

      const order = await tx.order.create({
        data: {
          orderNumber,
          publicId,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          deliveryMethod: input.deliveryMethod,
          deliveryCity: input.deliveryCity ?? null,
          deliveryProvince: input.deliveryProvince ?? null,
          affiliateId,
          subtotalCentavos,
          discountCentavos,
          totalCentavos,
          targetShipDate,
          privacyConsentAt: new Date(),
          marketingConsent: input.marketingConsent,
          marketingConsentAt: input.marketingConsent ? new Date() : null,
          items: { create: orderItemsData },
          statusHistory: { create: { toStatus: 'AWAITING_PAYMENT', changedBy: 'system' } },
        },
      });

      return { ok: true as const, publicId: order.publicId, orderNumber: order.orderNumber };
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }
}

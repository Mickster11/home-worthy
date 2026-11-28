'use server';

import { prisma } from '../prisma';
import { computeTargetShipDate, validateCheckoutInput, type CheckoutInput, type CheckoutResult } from '../checkout';

class CheckoutError extends Error {}

/**
 * Server Action: re-fetches live price/stock for every line (never trusts the
 * client's cached cart), reserves stock for available-now items inside a
 * transaction, and creates the order. Made-to-order items are never
 * stock-gated here — the business doesn't hold inventory for them ahead of
 * an order, so quantity ordered against them isn't checked against stock.
 *
 * Lives in its own 'use server'-at-top-of-file module (rather than an inline
 * function-level directive in lib/checkout.ts) because Next.js rejects an
 * inline "use server" action that a Client Component imports directly —
 * only whole "use server" modules can be called that way.
 */
export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  // A Server Action is a public endpoint: HTML's `required`/`min` on the
  // checkout form are not a security boundary, so everything the client
  // could have skipped or tampered with is re-validated here first.
  const validationError = validateCheckoutInput(input);
  if (validationError) {
    return { ok: false, error: validationError };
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
          const name = variant?.product.name ?? 'An item';
          throw new CheckoutError(`"${name}" is no longer available. Please remove it from your cart and try again.`);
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
    // Anything else (a DB timeout, a deadlock, a constraint violation) must
    // still come back as a result the UI can show and recover from, not an
    // unhandled rejection that leaves the "Placing order..." button stuck.
    console.error('placeOrder failed unexpectedly', error);
    return { ok: false, error: 'Something went wrong placing your order. Please try again.' };
  }
}

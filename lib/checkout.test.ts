import { describe, it, expect, afterEach } from 'vitest';
import { computeTargetShipDate, placeOrder, type CheckoutInput } from './checkout';
import { prisma } from './prisma';

describe('computeTargetShipDate (pure, no DB)', () => {
  const today = new Date('2026-11-27T00:00:00.000Z');

  it('is today for an all-available-now cart', () => {
    const result = computeTargetShipDate([{ availabilityType: 'AVAILABLE_NOW', leadTimeDays: null }], 7, today);
    expect(result.toISOString().slice(0, 10)).toBe('2026-11-27');
  });

  it('uses a made-to-order item\'s explicit lead time', () => {
    const result = computeTargetShipDate([{ availabilityType: 'MADE_TO_ORDER', leadTimeDays: 14 }], 7, today);
    expect(result.toISOString().slice(0, 10)).toBe('2026-12-11');
  });

  it('uses the longest lead time among several made-to-order items', () => {
    const result = computeTargetShipDate(
      [
        { availabilityType: 'MADE_TO_ORDER', leadTimeDays: 7 },
        { availabilityType: 'MADE_TO_ORDER', leadTimeDays: 14 },
        { availabilityType: 'AVAILABLE_NOW', leadTimeDays: null },
      ],
      7,
      today,
    );
    expect(result.toISOString().slice(0, 10)).toBe('2026-12-11');
  });

  it('falls back to the default lead time when a made-to-order item has none set', () => {
    const result = computeTargetShipDate([{ availabilityType: 'MADE_TO_ORDER', leadTimeDays: null }], 10, today);
    expect(result.toISOString().slice(0, 10)).toBe('2026-12-07');
  });
});

describe('placeOrder (integration, live database)', () => {
  const baseInput: Omit<CheckoutInput, 'items'> = {
    customerName: 'Test Buyer',
    customerEmail: 'test-buyer@example.com',
    customerPhone: '09171234567',
    deliveryMethod: 'PICKUP',
    privacyConsent: true,
    marketingConsent: false,
  };

  const createdOrderIds: string[] = [];

  afterEach(async () => {
    for (const id of createdOrderIds.splice(0)) {
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: id } });
      await prisma.orderItem.deleteMany({ where: { orderId: id } });
      await prisma.order.delete({ where: { id } });
    }
  });

  async function getVariant(productSlug: string) {
    const product = await prisma.product.findUniqueOrThrow({
      where: { slug: productSlug },
      include: { variants: true },
    });
    return product.variants[0];
  }

  it('rejects when privacyConsent is false, creating no order', async () => {
    const before = await prisma.order.count();
    const variant = await getVariant('classic-bulb-planter');
    const result = await placeOrder({ ...baseInput, privacyConsent: false, items: [{ variantId: variant.id, quantity: 1 }] });
    expect(result.ok).toBe(false);
    expect(await prisma.order.count()).toBe(before);
  });

  it('places a real order, decrements stock, and logs the status history', async () => {
    const variant = await getVariant('classic-bulb-planter');
    const stockBefore = variant.stock;

    const result = await placeOrder({ ...baseInput, items: [{ variantId: variant.id, quantity: 2 }] });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    createdOrderIds.push((await prisma.order.findUniqueOrThrow({ where: { publicId: result.publicId } })).id);

    expect(result.orderNumber).toMatch(/^HW-\d{4}-\d{5}$/);

    const variantAfter = await prisma.productVariant.findUniqueOrThrow({ where: { id: variant.id } });
    expect(variantAfter.stock).toBe(stockBefore - 2);

    const order = await prisma.order.findUniqueOrThrow({
      where: { publicId: result.publicId },
      include: { items: true, statusHistory: true },
    });
    expect(order.items).toHaveLength(1);
    expect(order.items[0].quantity).toBe(2);
    expect(order.statusHistory).toHaveLength(1);
    expect(order.statusHistory[0].toStatus).toBe('AWAITING_PAYMENT');
    expect(order.status).toBe('AWAITING_PAYMENT');
  });

  it('fails cleanly when the requested quantity exceeds available stock, creating no order and decrementing nothing', async () => {
    const variant = await getVariant('classic-bulb-planter');
    const before = await prisma.order.count();

    const result = await placeOrder({ ...baseInput, items: [{ variantId: variant.id, quantity: variant.stock + 1000 }] });

    expect(result.ok).toBe(false);
    expect(await prisma.order.count()).toBe(before);
    const variantAfter = await prisma.productVariant.findUniqueOrThrow({ where: { id: variant.id } });
    expect(variantAfter.stock).toBe(variant.stock);
  });

  it('lets exactly one of two concurrent checkouts for the same stock-1 variant succeed', async () => {
    const product = await prisma.product.findUniqueOrThrow({ where: { slug: 'raw-finish-jar-small' } });
    const variant = await prisma.productVariant.findFirstOrThrow({ where: { productId: product.id } });
    await prisma.productVariant.update({ where: { id: variant.id }, data: { stock: 1 } });

    try {
      const [a, b] = await Promise.all([
        placeOrder({ ...baseInput, items: [{ variantId: variant.id, quantity: 1 }] }),
        placeOrder({ ...baseInput, items: [{ variantId: variant.id, quantity: 1 }] }),
      ]);

      const results = [a, b];
      for (const r of results) {
        if (r.ok) createdOrderIds.push((await prisma.order.findUniqueOrThrow({ where: { publicId: r.publicId } })).id);
      }

      const succeeded = results.filter((r) => r.ok);
      const failed = results.filter((r) => !r.ok);
      expect(succeeded).toHaveLength(1);
      expect(failed).toHaveLength(1);

      const finalVariant = await prisma.productVariant.findUniqueOrThrow({ where: { id: variant.id } });
      expect(finalVariant.stock).toBe(0);
    } finally {
      await prisma.productVariant.update({ where: { id: variant.id }, data: { stock: 1 } });
    }
  });

  it('applies the WELCOME5 affiliate discount, case-insensitively', async () => {
    const variant = await getVariant('classic-bulb-planter');
    const result = await placeOrder({ ...baseInput, affiliateCode: 'welcome5', items: [{ variantId: variant.id, quantity: 1 }] });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const order = await prisma.order.findUniqueOrThrow({ where: { publicId: result.publicId } });
    createdOrderIds.push(order.id);

    expect(order.discountCentavos).toBe(Math.round(variant.priceCentavos * 0.05));
    expect(order.totalCentavos).toBe(order.subtotalCentavos - order.discountCentavos);
  });

  it('ignores an unknown affiliate code without failing the order', async () => {
    const variant = await getVariant('classic-bulb-planter');
    const result = await placeOrder({ ...baseInput, affiliateCode: 'NOT-A-REAL-CODE', items: [{ variantId: variant.id, quantity: 1 }] });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const order = await prisma.order.findUniqueOrThrow({ where: { publicId: result.publicId } });
    createdOrderIds.push(order.id);
    expect(order.discountCentavos).toBe(0);
  });

  it("uses the longest lead time among the cart's items for the order's targetShipDate", async () => {
    const availableNow = await getVariant('classic-bulb-planter');
    const madeToOrder = await getVariant('charcoal-glaze-vase');

    const result = await placeOrder({
      ...baseInput,
      items: [
        { variantId: availableNow.id, quantity: 1 },
        { variantId: madeToOrder.id, quantity: 1 },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const order = await prisma.order.findUniqueOrThrow({ where: { publicId: result.publicId } });
    createdOrderIds.push(order.id);

    const expected = new Date();
    expected.setDate(expected.getDate() + 14);
    expect(order.targetShipDate.toISOString().slice(0, 10)).toBe(expected.toISOString().slice(0, 10));
  });
});

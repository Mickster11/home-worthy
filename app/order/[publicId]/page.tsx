import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { formatPHP } from '@/lib/money';

export const instant = false;

async function getOrder(publicId: string) {
  return prisma.order.findUnique({
    where: { publicId },
    include: { items: true, affiliate: true },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicId: string }>;
}): Promise<Metadata> {
  const { publicId } = await params;
  const order = await getOrder(publicId);
  if (!order) {
    // Ruling: same Cache Components limitation documented in
    // app/products/[slug]/page.tsx and app/collections/[slug]/page.tsx —
    // an unknown publicId still serves a 200 shell; noindex keeps it out
    // of search results.
    return { title: 'Order not found — Home Worthy', robots: { index: false, follow: false } };
  }
  return { title: `Order ${order.orderNumber} — Home Worthy`, robots: { index: false, follow: false } };
}

const STATUS_LABELS: Record<string, string> = {
  AWAITING_PAYMENT: 'Awaiting payment',
  PAYMENT_SUBMITTED: 'Payment submitted',
  PAID: 'Paid',
  PROCESSING: 'Processing',
  READY: 'Ready for pickup / delivery',
  PICKED_UP: 'Picked up',
  COMPLETED: 'Completed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  PAYMENT_REJECTED: 'Payment rejected',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;
  const order = await getOrder(publicId);
  if (!order) notFound();

  const shipDateLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(
    order.targetShipDate,
  );

  return (
    <div className="mx-auto max-w-[720px] px-5 py-10">
      <p className="text-sm text-hw-ink-soft">Thank you, {order.customerName}.</p>
      <h1 className="mb-1 font-serif text-3xl font-semibold text-hw-ink">Order {order.orderNumber}</h1>
      <p className="mb-8 text-sm text-hw-taupe">{STATUS_LABELS[order.status] ?? order.status}</p>

      <div className="flex flex-col gap-3 border-y border-hw-sand py-6">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span className="text-hw-ink-soft">
              {item.productName} × {item.quantity}
            </span>
            <span className="text-hw-ink">{formatPHP(item.priceCentavos * item.quantity)}</span>
          </div>
        ))}

        <div className="mt-2 flex flex-col gap-1 border-t border-hw-sand pt-3 text-sm">
          <div className="flex justify-between">
            <span className="text-hw-ink-soft">Subtotal</span>
            <span className="text-hw-ink">{formatPHP(order.subtotalCentavos)}</span>
          </div>
          {order.discountCentavos > 0 && (
            <div className="flex justify-between">
              <span className="text-hw-ink-soft">
                Discount{order.affiliate ? ` (${order.affiliate.code})` : ''}
              </span>
              <span className="text-hw-ink">−{formatPHP(order.discountCentavos)}</span>
            </div>
          )}
          <div className="flex justify-between text-base">
            <span className="text-hw-ink">Total</span>
            <span className="text-hw-ink">{formatPHP(order.totalCentavos)}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-1 text-sm">
        <span className="text-hw-taupe">Pickup or delivery</span>
        {order.deliveryMethod === 'PICKUP' ? (
          <span className="text-hw-ink">
            Store pickup — The Junction at Carmelray, Calamba, Laguna, 10:00 AM – 8:00 PM
          </span>
        ) : (
          <span className="text-hw-ink">
            Lalamove delivery to {order.deliveryCity}, {order.deliveryProvince} (fee paid by you when booked)
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-1 text-sm">
        <span className="text-hw-taupe">Estimated ship date</span>
        <span className="text-hw-ink">{shipDateLabel}</span>
      </div>

      <p className="mt-8 border-t border-hw-sand pt-6 text-sm text-hw-ink-soft">
        Payment instructions will be sent to {order.customerEmail} shortly.
      </p>
    </div>
  );
}

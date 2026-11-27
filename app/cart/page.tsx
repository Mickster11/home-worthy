'use client';

import Link from 'next/link';
import { useCart } from '@/components/cart/CartProvider';
import { formatPHP } from '@/lib/money';

export default function CartPage() {
  const { items, setQuantity, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1360px] flex-col items-center gap-4 px-5 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-hw-ink">Your cart is empty</h1>
        <Link href="/shop" className="border-b border-hw-ink text-sm tracking-wide">
          Continue shopping
        </Link>
      </div>
    );
  }

  const subtotalCentavos = items.reduce((sum, item) => sum + item.priceCentavos * item.quantity, 0);

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10">
      <h1 className="mb-8 font-serif text-3xl font-semibold text-hw-ink">Your cart</h1>

      <div className="flex flex-col gap-5">
        {items.map((item) => (
          <div
            key={item.variantId}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-hw-sand pb-5"
          >
            <div className="flex flex-col gap-1">
              <Link href={`/products/${item.productSlug}`} className="text-sm text-hw-ink">
                {item.name}
              </Link>
              <span className="text-sm text-hw-ink-soft">{formatPHP(item.priceCentavos)} each</span>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                Qty
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => setQuantity(item.variantId, Number(e.target.value))}
                  className="h-10 w-16 rounded-[2px] border border-hw-sand bg-hw-ivory px-2 text-center"
                />
              </label>
              <span className="w-24 text-right text-sm text-hw-ink">
                {formatPHP(item.priceCentavos * item.quantity)}
              </span>
              <button
                type="button"
                onClick={() => removeItem(item.variantId)}
                className="text-sm text-hw-taupe hover:text-hw-ink"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-end gap-4">
        <p className="text-sm text-hw-ink-soft">
          Subtotal (estimate): <span className="text-lg text-hw-ink">{formatPHP(subtotalCentavos)}</span>
        </p>
        <Link
          href="/checkout"
          className="inline-flex h-12 items-center justify-center rounded-[2px] bg-hw-ink px-8 text-sm tracking-wide text-hw-ivory hover:bg-hw-ink-soft"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}

'use client';

import { useCart } from './CartProvider';

type AddToCartButtonProps = {
  variantId: string;
  productSlug: string;
  name: string;
  priceCentavos: number;
  inStock: boolean;
};

export function AddToCartButton({ variantId, productSlug, name, priceCentavos, inStock }: AddToCartButtonProps) {
  const { addItem } = useCart();

  if (!inStock) {
    return (
      <button
        type="button"
        disabled
        className="h-12 w-full cursor-not-allowed rounded-[2px] bg-hw-sand text-sm tracking-wide text-hw-taupe"
      >
        Sold out
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => addItem({ variantId, productSlug, name, priceCentavos, quantity: 1 })}
      className="h-12 w-full rounded-[2px] bg-hw-ink text-sm tracking-wide text-hw-ivory hover:bg-hw-ink-soft"
    >
      Add to cart
    </button>
  );
}

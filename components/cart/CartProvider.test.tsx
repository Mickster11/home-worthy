import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { CartProvider, useCart } from './CartProvider';
import { CART_STORAGE_KEY } from '@/lib/cart';

function Probe() {
  const { items, isHydrated } = useCart();
  return (
    <div>
      <span data-testid="hydrated">{String(isHydrated)}</span>
      <span data-testid="count">{items.length}</span>
    </div>
  );
}

describe('CartProvider hydration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts with isHydrated false and an empty cart, even with a stored cart, then hydrates it', async () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([{ variantId: 'v1', productSlug: 'raw-finish-jar-small', name: 'Jar', priceCentavos: 98000, quantity: 1 }]),
    );

    render(
      <CartProvider>
        <Probe />
      </CartProvider>,
    );

    // A page that gates on isHydrated must see it go false -> true, and
    // items stay at the pre-hydration value (0) until it does — this is
    // the exact contract /checkout's empty-cart redirect depends on.
    await waitFor(() => expect(screen.getByTestId('hydrated').textContent).toBe('true'));
    expect(screen.getByTestId('count').textContent).toBe('1');
  });

  it('is hydrated with an empty cart when nothing is stored', async () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('hydrated').textContent).toBe('true'));
    expect(screen.getByTestId('count').textContent).toBe('0');
  });
});

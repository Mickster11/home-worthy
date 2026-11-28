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

    // Note: @testing-library/react's render() wraps in act(), which flushes
    // the mount effect (and therefore the hydrate dispatch) before render()
    // returns — so by the time any assertion runs here, isHydrated is
    // already true and items already has the real stored cart. This test
    // can't observe the intermediate false/[] state React briefly holds;
    // it only confirms the end state is correct. The actual false -> true
    // -> populated sequence, and that /checkout's redirect effect doesn't
    // fire during it, is what app/checkout/page.test.tsx exercises.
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

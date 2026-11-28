import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { CartProvider } from '@/components/cart/CartProvider';
import { CART_STORAGE_KEY } from '@/lib/cart';
import CheckoutPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

describe('CheckoutPage redirect gating', () => {
  const replace = vi.fn();
  const push = vi.fn();

  beforeEach(() => {
    replace.mockClear();
    push.mockClear();
    window.localStorage.clear();
    vi.mocked(useRouter).mockReturnValue({ replace, push } as unknown as ReturnType<typeof useRouter>);
  });

  it('does not redirect away from a non-empty cart, even though items start at [] before hydration', async () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([{ variantId: 'v1', productSlug: 'raw-finish-jar-small', name: 'Jar', priceCentavos: 98000, quantity: 1 }]),
    );

    render(
      <CartProvider>
        <CheckoutPage />
      </CartProvider>,
    );

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument());
    expect(replace).not.toHaveBeenCalled();
  });

  it('redirects to /cart once hydration completes and finds a genuinely empty cart', async () => {
    render(
      <CartProvider>
        <CheckoutPage />
      </CartProvider>,
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/cart'));
  });
});

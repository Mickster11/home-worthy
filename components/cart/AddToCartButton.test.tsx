import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useCart } from './CartProvider';
import { AddToCartButton } from './AddToCartButton';

vi.mock('./CartProvider', async () => {
  const actual = await vi.importActual<typeof import('./CartProvider')>('./CartProvider');
  return { ...actual, useCart: vi.fn() };
});

describe('AddToCartButton', () => {
  const addItem = vi.fn();

  beforeEach(() => {
    addItem.mockClear();
    vi.mocked(useCart).mockReturnValue({
      items: [],
      addItem,
      removeItem: vi.fn(),
      setQuantity: vi.fn(),
      clear: vi.fn(),
      totalQuantity: 0,
      isHydrated: true,
    });
  });

  it('adds the variant to the cart when clicked', async () => {
    const user = userEvent.setup();
    render(
      <AddToCartButton
        variantId="v1"
        productSlug="raw-finish-jar-small"
        name="Raw-Finish Jar, Small"
        priceCentavos={98000}
        inStock
      />,
    );
    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(addItem).toHaveBeenCalledWith({
      variantId: 'v1',
      productSlug: 'raw-finish-jar-small',
      name: 'Raw-Finish Jar, Small',
      priceCentavos: 98000,
      quantity: 1,
    });
  });

  it('is disabled and reads "Sold out" when out of stock', () => {
    render(
      <AddToCartButton
        variantId="v1"
        productSlug="narrow-hallway-vase"
        name="Narrow Hallway Vase"
        priceCentavos={89000}
        inStock={false}
      />,
    );
    const button = screen.getByRole('button', { name: /sold out/i });
    expect(button).toBeDisabled();
  });
});

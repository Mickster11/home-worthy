import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from './Header';
import { CartProvider } from '@/components/cart/CartProvider';
import { AddToCartButton } from '@/components/cart/AddToCartButton';

function renderHeader(children: React.ReactNode = <Header />) {
  return render(<CartProvider>{children}</CartProvider>);
}

describe('Header', () => {
  it('shows the primary nav links', () => {
    renderHeader();
    expect(screen.getByRole('link', { name: 'Shop' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Collections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Casa Casera' })).toBeInTheDocument();
  });

  it('opens the mobile drawer and focuses it, then closes on Escape', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: /open menu/i }));
    const drawer = screen.getByRole('dialog', { name: /menu/i });
    expect(drawer).toBeInTheDocument();
    expect(drawer.contains(document.activeElement)).toBe(true);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /menu/i })).not.toBeInTheDocument();
  });

  it('closes the drawer when its close button is clicked', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: /open menu/i }));
    await user.click(screen.getByRole('button', { name: /close menu/i }));
    expect(screen.queryByRole('dialog', { name: /menu/i })).not.toBeInTheDocument();
  });

  it('returns focus to the open-menu button after closing', async () => {
    const user = userEvent.setup();
    renderHeader();
    const openButton = screen.getByRole('button', { name: /open menu/i });
    await user.click(openButton);
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(openButton);
  });

  it('traps Tab focus inside the drawer, wrapping at both ends', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: /open menu/i }));

    const drawer = screen.getByRole('dialog', { name: /menu/i });
    const closeButton = within(drawer).getByRole('button', { name: /close menu/i });
    const lastLink = within(drawer).getByRole('link', { name: 'FAQs' });

    expect(document.activeElement).toBe(closeButton);

    await user.tab({ shift: true });
    expect(document.activeElement).toBe(lastLink);

    await user.tab();
    expect(document.activeElement).toBe(closeButton);
  });

  it('locks page scroll while open and restores it on close', async () => {
    const user = userEvent.setup();
    renderHeader();
    expect(document.body.style.overflow).not.toBe('hidden');
    await user.click(screen.getByRole('button', { name: /open menu/i }));
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(document.body.style.overflow).not.toBe('hidden');
  });

  it("reflects the cart's item count and links to /cart", async () => {
    const user = userEvent.setup();
    renderHeader(
      <>
        <Header />
        <AddToCartButton variantId="v1" productSlug="raw-finish-jar-small" name="Raw-Finish Jar, Small" priceCentavos={98000} inStock />
      </>,
    );
    expect(screen.getByRole('link', { name: /cart, 0 items/i })).toHaveAttribute('href', '/cart');
    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByRole('link', { name: /cart, 1 item/i })).toBeInTheDocument();
  });
});

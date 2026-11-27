import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductCard } from './ProductCard';
import type { ProductSummary } from '@/lib/catalog';

const availableNowFixture: ProductSummary = {
  slug: 'fluted-stoneware-pot-tall',
  name: 'Fluted Stoneware Pot, Tall',
  availabilityType: 'AVAILABLE_NOW',
  leadTimeDays: null,
  images: [{ url: '', altText: 'Fluted Stoneware Pot, Tall' }],
  variants: [{ id: 'v1', stock: 12, priceCentavos: 245000 }],
};

const soldOutFixture: ProductSummary = {
  ...availableNowFixture,
  slug: 'narrow-hallway-vase',
  name: 'Narrow Hallway Vase',
  variants: [{ id: 'v1', stock: 0, priceCentavos: 89000 }],
};

const oneOfAKindFixture: ProductSummary = {
  ...availableNowFixture,
  slug: 'raw-finish-jar-small',
  name: 'Raw-Finish Jar, Small',
  variants: [{ id: 'v1', stock: 1, priceCentavos: 98000 }],
};

const madeToOrderFixture: ProductSummary = {
  ...availableNowFixture,
  slug: 'ribbed-stoneware-planter',
  name: 'Ribbed Stoneware Planter',
  availabilityType: 'MADE_TO_ORDER',
  leadTimeDays: null,
  variants: [{ id: 'v1', stock: 0, priceCentavos: 185000 }],
};

describe('ProductCard', () => {
  it('shows the price and availability line for an available-now product', () => {
    render(<ProductCard product={availableNowFixture} defaultLeadTimeDays={7} />);
    expect(screen.getByText('₱2,450.00')).toBeInTheDocument();
    expect(screen.getByText(/Available now/i)).toBeInTheDocument();
  });

  it('shows "Sold out" for an available-now product with no stock, consistently in the badge and the availability line', () => {
    render(<ProductCard product={soldOutFixture} defaultLeadTimeDays={7} />);
    expect(screen.getAllByText('Sold out')).toHaveLength(2);
  });

  it('shows "One of a kind" for a single-variant, stock-1 product', () => {
    render(<ProductCard product={oneOfAKindFixture} defaultLeadTimeDays={7} />);
    expect(screen.getByText('One of a kind')).toBeInTheDocument();
  });

  it('falls back to the default lead time when the product has none set', () => {
    render(<ProductCard product={madeToOrderFixture} defaultLeadTimeDays={7} />);
    expect(screen.getByText(/Lead time: 1 week/i)).toBeInTheDocument();
  });

  it('uses the product-specific lead time when set', () => {
    render(
      <ProductCard
        product={{ ...madeToOrderFixture, leadTimeDays: 14 }}
        defaultLeadTimeDays={7}
      />,
    );
    expect(screen.getByText(/Lead time: 2 weeks/i)).toBeInTheDocument();
  });

  it('links to the product detail page', () => {
    render(<ProductCard product={availableNowFixture} defaultLeadTimeDays={7} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/products/fluted-stoneware-pot-tall');
  });
});

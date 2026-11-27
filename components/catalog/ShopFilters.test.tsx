import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter, usePathname } from 'next/navigation';
import { ShopFilters } from './ShopFilters';

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
}));

const collections = [
  { slug: 'pots', name: 'Pots', heroImageUrl: null },
  { slug: 'jars', name: 'Jars', heroImageUrl: null },
];

describe('ShopFilters', () => {
  const push = vi.fn();

  beforeEach(() => {
    push.mockClear();
    vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    vi.mocked(usePathname).mockReturnValue('/shop');
  });

  it('navigates to a URL with the chosen collection as a query param', async () => {
    const user = userEvent.setup();
    render(<ShopFilters collections={collections} current={{}} />);
    await user.selectOptions(screen.getByLabelText(/category/i), 'jars');
    expect(push).toHaveBeenCalledWith(expect.stringContaining('collection=jars'));
  });

  it('navigates to a URL with the chosen availability as a query param', async () => {
    const user = userEvent.setup();
    render(<ShopFilters collections={collections} current={{}} />);
    await user.selectOptions(screen.getByLabelText(/availability/i), 'made_to_order');
    expect(push).toHaveBeenCalledWith(expect.stringContaining('availability=made_to_order'));
  });

  it('navigates to a URL with the chosen sort as a query param', async () => {
    const user = userEvent.setup();
    render(<ShopFilters collections={collections} current={{}} />);
    await user.selectOptions(screen.getByLabelText(/sort/i), 'price_asc');
    expect(push).toHaveBeenCalledWith(expect.stringContaining('sort=price_asc'));
  });

  it('preserves existing filters when changing one of them', async () => {
    const user = userEvent.setup();
    render(<ShopFilters collections={collections} current={{ collectionSlug: 'jars' }} />);
    await user.selectOptions(screen.getByLabelText(/sort/i), 'newest');
    expect(push).toHaveBeenCalledWith(expect.stringContaining('collection=jars'));
    expect(push).toHaveBeenCalledWith(expect.stringContaining('sort=newest'));
  });

  it('navigates with a search query on submit', async () => {
    const user = userEvent.setup();
    render(<ShopFilters collections={collections} current={{}} />);
    const input = screen.getByRole('searchbox', { name: /search/i });
    await user.type(input, 'vase{Enter}');
    expect(push).toHaveBeenCalledWith(expect.stringContaining('search=vase'));
  });
});

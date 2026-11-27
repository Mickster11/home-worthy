import { describe, it, expect } from 'vitest';
import { cartReducer, type CartItem } from './cart';

const jar: CartItem = { variantId: 'v1', productSlug: 'raw-finish-jar-small', name: 'Raw-Finish Jar, Small', priceCentavos: 98000, quantity: 1 };
const vase: CartItem = { variantId: 'v2', productSlug: 'narrow-hallway-vase', name: 'Narrow Hallway Vase', priceCentavos: 89000, quantity: 1 };

describe('cartReducer', () => {
  it('adds a new item to an empty cart', () => {
    const result = cartReducer([], { type: 'add', item: jar });
    expect(result).toEqual([jar]);
  });

  it('adding an existing variant increments its quantity instead of duplicating the line', () => {
    const result = cartReducer([jar], { type: 'add', item: { ...jar, quantity: 2 } });
    expect(result).toEqual([{ ...jar, quantity: 3 }]);
  });

  it('adding a different variant appends a new line', () => {
    const result = cartReducer([jar], { type: 'add', item: vase });
    expect(result).toEqual([jar, vase]);
  });

  it('removes a line by variantId', () => {
    const result = cartReducer([jar, vase], { type: 'remove', variantId: 'v1' });
    expect(result).toEqual([vase]);
  });

  it('setQuantity updates the quantity for that line', () => {
    const result = cartReducer([jar, vase], { type: 'setQuantity', variantId: 'v2', quantity: 5 });
    expect(result).toEqual([jar, { ...vase, quantity: 5 }]);
  });

  it('setQuantity to 0 removes the line', () => {
    const result = cartReducer([jar, vase], { type: 'setQuantity', variantId: 'v1', quantity: 0 });
    expect(result).toEqual([vase]);
  });

  it('clear empties the cart', () => {
    const result = cartReducer([jar, vase], { type: 'clear' });
    expect(result).toEqual([]);
  });

  it('hydrate replaces the whole cart (used once, after mount, to load from localStorage without an SSR mismatch)', () => {
    const result = cartReducer([], { type: 'hydrate', items: [jar, vase] });
    expect(result).toEqual([jar, vase]);
  });
});

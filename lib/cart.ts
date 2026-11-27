export type CartItem = {
  variantId: string;
  productSlug: string;
  name: string;
  priceCentavos: number;
  quantity: number;
};

export type CartAction =
  | { type: 'add'; item: CartItem }
  | { type: 'remove'; variantId: string }
  | { type: 'setQuantity'; variantId: string; quantity: number }
  | { type: 'clear' }
  | { type: 'hydrate'; items: CartItem[] };

export const CART_STORAGE_KEY = 'home-worthy-cart';

/** Pure cart state transitions — no React, no localStorage, fully unit-testable. */
export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      const existing = items.find((i) => i.variantId === action.item.variantId);
      if (!existing) return [...items, action.item];
      return items.map((i) =>
        i.variantId === action.item.variantId ? { ...i, quantity: i.quantity + action.item.quantity } : i,
      );
    }
    case 'remove':
      return items.filter((i) => i.variantId !== action.variantId);
    case 'setQuantity':
      if (action.quantity <= 0) {
        return items.filter((i) => i.variantId !== action.variantId);
      }
      return items.map((i) => (i.variantId === action.variantId ? { ...i, quantity: action.quantity } : i));
    case 'clear':
      return [];
    case 'hydrate':
      return action.items;
  }
}

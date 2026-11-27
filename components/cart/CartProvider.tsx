'use client';

import { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { cartReducer, CART_STORAGE_KEY, type CartItem } from '@/lib/cart';

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  totalQuantity: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Starts empty on both server and client so the first client render
  // matches the server-rendered HTML exactly — reading localStorage during
  // the initial render (even guarded by `typeof window`) makes the client's
  // first render differ from the server's, which React flags as a
  // hydration mismatch. The real cart is loaded in an effect below, after
  // hydration has already completed.
  const [items, dispatch] = useReducer(cartReducer, []);
  const isFirstPersist = useRef(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) dispatch({ type: 'hydrate', items: JSON.parse(raw) as CartItem[] });
    } catch {
      // Corrupt or inaccessible storage: start with an empty cart.
    }
  }, []);

  useEffect(() => {
    // Skip the write that would otherwise fire on mount, before the
    // hydrate effect above has had a chance to run — it would overwrite a
    // real stored cart with the initial empty array.
    if (isFirstPersist.current) {
      isFirstPersist.current = false;
      return;
    }
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value: CartContextValue = {
    items,
    addItem: (item) => dispatch({ type: 'add', item }),
    removeItem: (variantId) => dispatch({ type: 'remove', variantId }),
    setQuantity: (variantId, quantity) => dispatch({ type: 'setQuantity', variantId, quantity }),
    clear: () => dispatch({ type: 'clear' }),
    totalQuantity: items.reduce((sum, i) => sum + i.quantity, 0),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { addToCart, cartDetails, changeQuantity, emptyCart, parseCart, type Cart, type CartDetails } from "@/lib/cart";

const STORAGE_KEY = "pokupi-cart";

type CartContextValue = {
  cart: Cart;
  details: CartDetails | null;
  ready: boolean;
  add: (restaurantId: string, itemId: string, addonIds: string[], quantity: number) => { replaced: boolean };
  change: (key: string, delta: number) => void;
  restore: (cart: Cart) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue>({
  cart: emptyCart, details: null, ready: false,
  add: () => ({ replaced: false }), change: () => {}, restore: () => {}, clear: () => {},
});

export const useCart = () => useContext(CartContext);

// The cart lives for the browser tab only, so it survives a reload and the trip to sign-in.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) setCart(parseCart(JSON.parse(raw)));
    } catch { /* unreadable storage means an empty cart */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (cart.lines.length) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      else window.sessionStorage.removeItem(STORAGE_KEY);
    } catch { /* storage can be unavailable; the cart still works in memory */ }
  }, [cart, ready]);

  const add = useCallback<CartContextValue["add"]>((restaurantId, itemId, addonIds, quantity) => {
    const replaced = cart.lines.length > 0 && cart.restaurantId !== restaurantId;
    setCart((current) => addToCart(current, restaurantId, itemId, addonIds, quantity));
    return { replaced };
  }, [cart]);
  const change = useCallback((key: string, delta: number) => setCart((current) => changeQuantity(current, key, delta)), []);
  const restore = useCallback((value: Cart) => setCart(parseCart(value)), []);
  const clear = useCallback(() => setCart(emptyCart), []);
  const details = useMemo(() => cartDetails(cart), [cart]);

  return <CartContext.Provider value={{ cart, details, ready, add, change, restore, clear }}>{children}</CartContext.Provider>;
}

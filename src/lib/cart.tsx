import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ORDER_ITEMS, centsFromPrice } from "@/data/menu";

type Cart = Record<string, number>;
export const FREE_DELIVERY = 2500;
export const DELIVERY_FEE = 290;
export const money = (cents: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
export const priceOf = (id: string) => centsFromPrice(ORDER_ITEMS.find((item) => item.id === id)?.price ?? "0");
export const deliveryCost = (subtotal: number) => subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
const KEY = "smash-distric-cart-v1";

function normalize(value: unknown): Cart {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).filter(([id, qty]) =>
    ORDER_ITEMS.some((item) => item.id === id) && Number.isInteger(qty) && qty > 0 && qty <= 99,
  ));
}

type CartContextValue = {
  cart: Cart; count: number; subtotal: number; ready: boolean;
  add: (id: string, quantity?: number) => void; setQuantity: (id: string, qty: number) => void; clear: () => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setCart(normalize(JSON.parse(localStorage.getItem(KEY) ?? "{}"))); } catch { /* Storage may be unavailable. */ }
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key === KEY) {
        try { setCart(normalize(JSON.parse(event.newValue ?? "{}"))); } catch { setCart({}); }
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (ready) { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* Storage may be unavailable. */ } }
  }, [cart, ready]);
  const setQuantity = (id: string, qty: number) => setCart((previous) => {
    if (!ORDER_ITEMS.some((item) => item.id === id)) return previous;
    const next = { ...previous };
    if (qty <= 0) delete next[id]; else next[id] = Math.min(99, Math.floor(qty));
    return next;
  });
  const add = (id: string, quantity = 1) => setCart((previous) => {
    if (!ORDER_ITEMS.some((item) => item.id === id) || !Number.isInteger(quantity) || quantity < 1) return previous;
    return { ...previous, [id]: Math.min(99, (previous[id] ?? 0) + quantity) };
  });
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => sum + priceOf(id) * qty, 0);
  return <CartContext.Provider value={{ cart, count, subtotal, ready, add, setQuantity, clear: () => setCart({}) }}>{children}</CartContext.Provider>;
}
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("CartProvider missing");
  return value;
}
export type Order = {
  number: string; name: string; phone: string; address: string; city: string; payment: "Carte" | "Espèces";
  lines: { id: string; name: string; qty: number; price: number }[]; subtotal: number; fee: number;
  extra?: string; notes?: string;
};
export const ORDER_KEY = "smash-distric-last-order-v1";

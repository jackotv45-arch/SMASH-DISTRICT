import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { resolveProduct, type ResolvedProduct } from "@/lib/customization";
import { DELIVERY_FEE_XAF, FREE_DELIVERY_XAF, formatXaf } from "@/data/pricing";
import { xafFromPrice } from "@/data/pricing";
import { useRestaurant } from "@/lib/restaurant";

type Cart = Record<string, number>;
export const FREE_DELIVERY = FREE_DELIVERY_XAF;
export const DELIVERY_FEE = DELIVERY_FEE_XAF;
export const money = formatXaf;
export const priceOf = (id: string) => resolveProduct(id)?.unitPrice ?? 0;
export const deliveryCost = (subtotal: number) => subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
const KEY = "smash-distric-cart-v1";

function normalize(value: unknown): Cart {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).filter(([id, qty]) =>
    !!resolveProduct(id) && Number.isInteger(qty) && qty > 0 && qty <= 99,
  ));
}

type CartContextValue = {
  cart: Cart; count: number; subtotal: number; ready: boolean;
  priceOf: (id: string) => number;
  products: (cart: Cart) => (ResolvedProduct & { quantity: number })[];
  deliveryCost: (subtotal: number) => number; freeDelivery: number; hasUnavailable: boolean;
  add: (id: string, quantity?: number) => void; setQuantity: (id: string, qty: number) => void; clear: () => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const restaurant = useRestaurant();
  const managedProduct = (id: string): ResolvedProduct | null => {
    const product = resolveProduct(id);
    if (!product) return null;
    const base = restaurant.catalog.find((item) => item.id === product.base.id) ?? product.base;
    const difference = xafFromPrice(base.price) - xafFromPrice(product.base.price);
    const name = id === `${base.id}-supplement` ? `${base.name} + steak & cheddar` : base.name;
    return { ...product, base, name, unitPrice: product.unitPrice + difference };
  };
  const managedPrice = (id: string) => managedProduct(id)?.unitPrice ?? 0;
  const products = (entries: Cart) => Object.entries(entries).flatMap(([id, quantity]) => {
    const product = managedProduct(id);
    return product ? [{ ...product, quantity }] : [];
  });
  const delivery = (subtotal: number) => subtotal === 0 || subtotal >= restaurant.data.settings.freeDelivery ? 0 : restaurant.data.settings.deliveryFee;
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
    if (!resolveProduct(id) || !Number.isInteger(qty)) return previous;
    const base = resolveProduct(id)?.base.id;
    if (base && !restaurant.isAvailable(base) && qty > (previous[id] ?? 0)) return previous;
    const next = { ...previous };
    if (qty <= 0) delete next[id]; else next[id] = Math.min(99, Math.floor(qty));
    return next;
  });
  const add = (id: string, quantity = 1) => setCart((previous) => {
    if (!resolveProduct(id) || !Number.isInteger(quantity) || quantity < 1) return previous;
    const base = resolveProduct(id)?.base.id;
    if (!base || !restaurant.isAvailable(base)) return previous;
    return { ...previous, [id]: Math.min(99, (previous[id] ?? 0) + quantity) };
  });
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => sum + managedPrice(id) * qty, 0);
  const hasUnavailable = Object.keys(cart).some((id) => { const base = resolveProduct(id)?.base.id; return !base || !restaurant.isAvailable(base); });
  return <CartContext.Provider value={{ cart, count, subtotal, ready: ready && restaurant.ready, add, setQuantity, clear: () => setCart({}), priceOf: managedPrice, products, deliveryCost: delivery, freeDelivery: restaurant.data.settings.freeDelivery, hasUnavailable }}>{children}</CartContext.Provider>;
}
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("CartProvider missing");
  return value;
}
export type Order = {
  number: string; name: string; phone: string; address: string; city: string; payment: "Carte" | "Espèces";
  lines: { id: string; name: string; qty: number; price: number; details?: string[] }[]; subtotal: number; fee: number;
  extra?: string; notes?: string;
};
export const ORDER_KEY = "smash-distric-last-order-xaf-v1";

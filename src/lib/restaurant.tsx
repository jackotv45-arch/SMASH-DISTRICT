import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MENU_ITEMS, type MenuItem } from "@/data/menu";
import { DELIVERY_FEE_XAF, FREE_DELIVERY_XAF, formatXaf } from "@/data/pricing";
import type { Order } from "@/lib/cart";

export const ORDER_STATUSES = ["nouvelle", "preparation", "livraison", "terminee", "annulee"] as const;
export type OrderStatus = typeof ORDER_STATUSES[number];
export const STATUS_LABELS: Record<OrderStatus, string> = {
  nouvelle: "Nouvelle", preparation: "En préparation", livraison: "En livraison",
  terminee: "Terminée", annulee: "Annulée",
};
export type ManagedOrder = Order & { createdAt: string; status: OrderStatus; example?: boolean };
export type ProductEdit = { name: string; description: string; price: number; available: boolean };
export type Activity = { id: string; at: string; message: string; example?: boolean };
type Settings = { deliveryFee: number; freeDelivery: number };
type RestaurantData = {
  products: Record<string, ProductEdit>;
  orders: ManagedOrder[];
  settings: Settings;
  activity: Activity[];
};
const KEY = "smash-distric-restaurant-v1";
const initial = (): RestaurantData => ({
  products: {}, orders: [], activity: [],
  settings: { deliveryFee: DELIVERY_FEE_XAF, freeDelivery: FREE_DELIVERY_XAF },
});
function readData(raw: string | null): RestaurantData {
  if (!raw) return initial();
  try {
    const value = JSON.parse(raw) as Partial<RestaurantData>;
    return {
      products: value.products ?? {},
      orders: Array.isArray(value.orders) ? value.orders : [],
      activity: Array.isArray(value.activity) ? value.activity : [],
      settings: { ...initial().settings, ...value.settings },
    };
  } catch { return initial(); }
}
function activity(message: string, example = false): Activity {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, at: new Date().toISOString(), message, ...(example ? { example: true } : {}) };
}
type RestaurantContextValue = {
  data: RestaurantData; ready: boolean; catalog: MenuItem[];
  isAvailable: (id: string) => boolean;
  recordOrder: (order: Order) => void;
  setStatus: (number: string, status: OrderStatus) => void;
  updateProduct: (id: string, edit: ProductEdit) => void;
  updateSettings: (settings: Settings) => void;
  addExamples: () => void; removeExamples: () => void;
};
const RestaurantContext = createContext<RestaurantContextValue | null>(null);
export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<RestaurantData>(initial);
  const latest = useRef(data);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { latest.current = readData(localStorage.getItem(KEY)); setData(latest.current); } catch { /* Browser storage may be unavailable. */ }
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key === KEY) { latest.current = readData(event.newValue); setData(latest.current); }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const commit = (change: (previous: RestaurantData) => RestaurantData) => {
    const next = change(latest.current);
    localStorage.setItem(KEY, JSON.stringify(next));
    latest.current = next;
    setData(next);
  };
  const catalog = MENU_ITEMS.map((item) => {
    const edit = data.products[item.id];
    return edit ? { ...item, name: edit.name, description: edit.description, price: formatXaf(edit.price) } : item;
  });
  const isAvailable = (id: string) => data.products[id]?.available !== false;
  const recordOrder = (order: Order) => commit((prev) => prev.orders.some((o) => o.number === order.number) ? prev : ({
    ...prev, orders: [{ ...order, createdAt: new Date().toISOString(), status: "nouvelle" }, ...prev.orders],
    activity: [activity(`Commande ${order.number} reçue`), ...prev.activity],
  }));
  const setStatus = (number: string, status: OrderStatus) => commit((prev) => {
    const order = prev.orders.find((o) => o.number === number);
    if (!order || order.status === status) return prev;
    return { ...prev, orders: prev.orders.map((o) => o.number === number ? { ...o, status } : o),
      activity: [activity(`Commande ${number} · ${STATUS_LABELS[status]}`, order.example), ...prev.activity] };
  });
  const updateProduct = (id: string, edit: ProductEdit) => {
    if (!MENU_ITEMS.some((item) => item.id === id) || !edit.name.trim() || !Number.isInteger(edit.price) || edit.price <= 0) return;
    commit((prev) => ({ ...prev, products: { ...prev.products, [id]: { ...edit, name: edit.name.trim() } },
      activity: [activity(`Plat modifié · ${edit.name.trim()}`), ...prev.activity] }));
  };
  const updateSettings = (settings: Settings) => {
    if (!Number.isInteger(settings.deliveryFee) || settings.deliveryFee < 0 || !Number.isInteger(settings.freeDelivery) || settings.freeDelivery <= 0) return;
    commit((prev) => ({ ...prev, settings, activity: [activity("Tarifs de livraison modifiés"), ...prev.activity] }));
  };
  const addExamples = () => commit((prev) => {
    if (prev.orders.some((o) => o.example)) return prev;
    const examples: ManagedOrder[] = Array.from({ length: 8 }, (_, i) => {
      const item = MENU_ITEMS[i % MENU_ITEMS.length]!;
      const qty = i % 3 + 1;
      const price = Number(item.price.replace(/\D/g, ""));
      const date = new Date(); date.setDate(date.getDate() - Math.floor(i / 2)); date.setHours(12 + i % 5, 15, 0, 0);
      return { number: `EXEMPLE-${i + 1}`, name: `Client exemple ${i + 1}`, phone: "", address: "Adresse exemple", city: "Libreville",
        payment: i % 2 ? "Espèces" : "Carte", lines: [{ id: item.id, name: item.name, qty, price }],
        subtotal: qty * price, fee: 0, createdAt: date.toISOString(), status: ORDER_STATUSES[i % ORDER_STATUSES.length]!, example: true };
    });
    return { ...prev, orders: [...examples, ...prev.orders], activity: [activity("Données d’exemple ajoutées", true), ...prev.activity] };
  });
  const removeExamples = () => commit((prev) => ({ ...prev, orders: prev.orders.filter((o) => !o.example), activity: prev.activity.filter((a) => !a.example) }));
  return <RestaurantContext.Provider value={{ data, ready, catalog, isAvailable, recordOrder, setStatus, updateProduct, updateSettings, addExamples, removeExamples }}>{children}</RestaurantContext.Provider>;
}
export function useRestaurant() {
  const value = useContext(RestaurantContext);
  if (!value) throw new Error("RestaurantProvider missing");
  return value;
}

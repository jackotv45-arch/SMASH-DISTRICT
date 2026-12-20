import { MENU_ITEMS, ORDER_ITEMS, type MenuItem } from "@/data/menu";
import { xafFromPrice } from "@/data/pricing";

type Ingredient = { id: string; label: string; removable: boolean };
type Extra = { id: string; label: string; amount: number };
export type Configuration = { removed: string[]; extras: Record<string, number> };
const ingredient = (id: string, label: string, removable = true): Ingredient => ({ id, label, removable });
const bread = ingredient("pain", "Pain brioché");
const beef = ingredient("steak", "Steak smash");
const chicken = ingredient("poulet", "Poulet croustillant");
const cheese = ingredient("cheddar", "Cheddar");
const pickles = ingredient("pickles", "Pickles");
const lettuce = ingredient("salade", "Salade");
const sauce = ingredient("sauce", "Sauce maison");
export const INGREDIENTS: Record<string, Ingredient[]> = {
  distric: [bread, beef, cheese, pickles, lettuce, sauce],
  brasier: [bread, beef, ingredient("pepper-jack", "Pepper jack"), ingredient("jalapenos", "Jalapeños"), ingredient("oignons", "Oignons frits"), ingredient("sauce-piment", "Sauce piment fumé")],
  croustillant: [bread, chicken, ingredient("coleslaw", "Coleslaw"), pickles, ingredient("miel-moutarde", "Miel-moutarde")],
  frites: [ingredient("frites", "Frites"), ingredient("sauce-cheddar", "Sauce cheddar"), ingredient("ciboulette", "Ciboulette")],
  tenders: [ingredient("poulet", "Tenders de poulet"), ingredient("barbecue", "Dip barbecue fumé")],
  milkshake: [ingredient("vanille", "Base vanille"), ingredient("caramel", "Caramel beurre salé"), ingredient("biscuit", "Éclats de biscuit")],
};
// Tarifs proposés, modifiables avant la mise en vente.
const steak: Extra = { id: "steak", label: "Steak supplémentaire", amount: 1300 };
const cheddar: Extra = { id: "cheddar", label: "Cheddar supplémentaire", amount: 700 };
const houseSauce: Extra = { id: "sauce", label: "Sauce maison supplémentaire", amount: 300 };
const onions: Extra = { id: "oignons", label: "Oignons croustillants", amount: 300 };
export const EXTRAS: Record<string, Extra[]> = {
  distric: [steak, cheddar, houseSauce, onions],
  brasier: [steak, cheddar, onions, { id: "sauce-piment", label: "Sauce piment fumé supplémentaire", amount: 300 }],
  croustillant: [houseSauce, onions, { id: "miel-moutarde", label: "Sauce miel-moutarde supplémentaire", amount: 300 }],
  frites: [{ id: "sauce-cheddar", label: "Sauce cheddar supplémentaire", amount: 700 }, houseSauce],
  tenders: [{ id: "barbecue", label: "Dip barbecue supplémentaire", amount: 300 }, houseSauce],
  milkshake: [{ id: "caramel", label: "Caramel supplémentaire", amount: 300 }, { id: "biscuit", label: "Biscuit supplémentaire", amount: 300 }],
};
export const emptyConfig = (): Configuration => ({ removed: [], extras: {} });
export function configurationFromId(id: string): Configuration | null {
  if (!id.startsWith("cfg~")) return null;
  const [prefix, baseId, removedRaw, extrasRaw, ...rest] = id.split("~");
  if (prefix !== "cfg" || !baseId || removedRaw === undefined || extrasRaw === undefined || rest.length) return null;
  const removed = removedRaw ? removedRaw.split(",") : [];
  const extras: Record<string, number> = {};
  if (extrasRaw) for (const entry of extrasRaw.split(",")) {
    const [key, value, ...more] = entry.split(":");
    const qty = Number(value);
    if (!key || more.length || !Number.isInteger(qty)) return null;
    extras[key] = qty;
  }
  const config = { removed, extras };
  return configId(baseId, config) === id && resolveProduct(id) ? config : null;
}
export function configId(baseId: string, config: Configuration) {
  const removed = [...new Set(config.removed)].sort();
  const extras = Object.entries(config.extras).filter(([, n]) => n > 0).sort(([a], [b]) => a.localeCompare(b));
  if (!removed.length && !extras.length) return baseId;
  return `cfg~${baseId}~${removed.join(",")}~${extras.map(([id, n]) => `${id}:${n}`).join(",")}`;
}
export function extraCost(baseId: string, config: Configuration) {
  return Object.entries(config.extras).reduce((sum, [id, qty]) => sum + (EXTRAS[baseId]?.find((extra) => extra.id === id)?.amount ?? 0) * qty, 0);
}
export type ResolvedProduct = { id: string; base: MenuItem; name: string; unitPrice: number; details: string[] };
export function resolveProduct(id: string): ResolvedProduct | null {
  const legacy = ORDER_ITEMS.find((item) => item.id === id);
  if (legacy) {
    const base = MENU_ITEMS.find((item) => item.id === id) ?? MENU_ITEMS.find((item) => `${item.id}-supplement` === id);
    return base ? { id, base, name: legacy.name, unitPrice: xafFromPrice(legacy.price), details: [] } : null;
  }
  const [prefix, baseId, removedRaw, extrasRaw, ...rest] = id.split("~");
  if (prefix !== "cfg" || !baseId || removedRaw === undefined || extrasRaw === undefined || rest.length) return null;
  const base = MENU_ITEMS.find((item) => item.id === baseId);
  if (!base) return null;
  const removed = removedRaw ? removedRaw.split(",") : [];
  if (removed.some((key) => !INGREDIENTS[baseId]?.some((i) => i.id === key && i.removable))) return null;
  const extras: Record<string, number> = {};
  if (extrasRaw) for (const entry of extrasRaw.split(",")) {
    const [key, value, ...more] = entry.split(":");
    const qty = Number(value);
    if (!key || more.length || !EXTRAS[baseId]?.some((e) => e.id === key) || !Number.isInteger(qty) || qty < 1 || qty > 3) return null;
    extras[key] = qty;
  }
  const config = { removed, extras };
  if (configId(baseId, config) !== id) return null;
  const details = [
    ...removed.map((key) => `Sans ${INGREDIENTS[baseId]?.find((i) => i.id === key)?.label.toLowerCase()}`),
    ...Object.entries(extras).map(([key, qty]) => `${qty} × ${EXTRAS[baseId]?.find((e) => e.id === key)?.label}`),
  ];
  return { id, base, name: base.name, unitPrice: xafFromPrice(base.price) + extraCost(baseId, config), details };
}
export function cartProducts(cart: Record<string, number>) {
  return Object.entries(cart).flatMap(([id, quantity]) => {
    const product = resolveProduct(id);
    return product ? [{ ...product, quantity }] : [];
  });
}

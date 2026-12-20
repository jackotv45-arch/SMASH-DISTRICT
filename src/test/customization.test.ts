import { describe, expect, it } from "vitest";
import { cartProducts, configId, configurationFromId, resolveProduct } from "@/lib/customization";

describe("personnalisation", () => {
  it("calcule et conserve les options", () => {
    const id = configId("distric", { removed: ["pickles"], extras: { steak: 1, cheddar: 2 } });
    const product = resolveProduct(id);
    expect(product?.unitPrice).toBe(10500);
    expect(product?.details).toContain("Sans pickles");
    expect(cartProducts({ [id]: 2 })[0]?.quantity).toBe(2);
  });
  it("sépare les compositions et refuse les options inconnues", () => {
    const first = configId("distric", { removed: ["salade"], extras: {} });
    const second = configId("distric", { removed: [], extras: { sauce: 1 } });
    expect(first).not.toBe(second);
    expect(resolveProduct("cfg~distric~inconnu~")).toBeNull();
    expect(resolveProduct("cfg~distric~~steak:99")).toBeNull();
    expect(resolveProduct("distric")?.unitPrice).toBe(7800);
    expect(resolveProduct("distric-supplement")?.unitPrice).toBe(9800);
  });
  it("recharge une composition existante pour l'éditer sans perdre suppléments ni retraits", () => {
    const original = { removed: ["pickles"], extras: { cheddar: 2 } };
    const id = configId("distric", original);
    expect(configurationFromId(id)).toEqual(original);
    expect(configurationFromId("distric")).toBeNull();
    expect(configurationFromId("cfg~distric~inconnu~")).toBeNull();
  });
});

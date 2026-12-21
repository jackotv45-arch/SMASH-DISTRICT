import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { ALLERGEN_HINTS, type MenuItem } from "@/data/menu";
import { money, useCart } from "@/lib/cart";
import { useRestaurant } from "@/lib/restaurant";
import { INGREDIENTS, EXTRAS, configId, configurationFromId, emptyConfig, extraCost } from "@/lib/customization";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ActionFeedback } from "./ActionFeedback";

export function ProductDetails({ item: initialItem }: { item: MenuItem }) {
  const { add, priceOf, setQuantity: setCartQuantity } = useCart();
  const { catalog, isAvailable } = useRestaurant();
  const item = catalog.find((product) => product.id === initialItem.id) ?? initialItem;
  const [quantity, setQuantity] = useState(1);
  const [config, setConfig] = useState(emptyConfig);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const supplements = extraCost(item.id, config);
  const total = (priceOf(item.id) + supplements) * quantity;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("edit");
    const saved = id ? configurationFromId(id) : null;
    if (!id || (!saved && id !== item.id)) return;
    if (id !== item.id && !id.startsWith(`cfg~${item.id}~`)) return;
    setEditingId(id);
    setConfig(saved ?? emptyConfig());
    const qty = Number(params.get("qty"));
    if (Number.isInteger(qty) && qty > 0 && qty <= 99) setQuantity(qty);
  }, [item.id]);
  const toggleIngredient = (id: string, included: boolean) => {
    setConfig((previous) => ({ ...previous, removed: included ? previous.removed.filter((key) => key !== id) : [...previous.removed, id] }));
    setAdded(false);
  };
  const changeExtra = (id: string, quantity: number) => {
    setConfig((previous) => {
      const extras = { ...previous.extras };
      if (quantity <= 0) delete extras[id]; else extras[id] = Math.min(3, quantity);
      return { ...previous, extras };
    });
    setAdded(false);
  };
  const addToCart = () => {
    if (!isAvailable(item.id)) return;
    const nextId = configId(item.id, config);
    if (editingId) setCartQuantity(editingId, 0);
    add(nextId, quantity);
    setAdded(true);
  };
  const action = <button type="button" disabled={!isAvailable(item.id)} onClick={addToCart} className="press-feedback flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 font-display text-xl uppercase text-primary-foreground hover:brightness-110 disabled:opacity-50">
    <ActionFeedback confirmed={added}>
      {!isAvailable(item.id) ? <>Indisponible</> : added ? <><Check className="size-5" /> Ajouté au panier · {money(total)}</> : <>Ajouter au panier · {money(total)} <ArrowRight className="size-5" /></>}
    </ActionFeedback>
  </button>;
  return <>
    <Header />
    <main className="mx-auto max-w-[1400px] px-5 pt-24 pb-28 md:px-10 md:pt-32 md:pb-20">
      <a href="/carte" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Retour à la carte</a>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
        <div className="overflow-hidden rounded-[2rem] bg-card lg:sticky lg:top-24">
          <img src={item.image} alt={item.alt} width={900} height={1125} className="max-h-[70vh] w-full object-cover lg:max-h-[76vh]" fetchPriority="high" />
        </div>
        <div className="space-y-6">
          <div>
            {item.tag && <span className="mb-3 inline-block rounded-full bg-ketchup px-3 py-1 text-xs font-bold tracking-widest text-ketchup-foreground uppercase">{item.tag}</span>}
            <h1 className="font-display text-[clamp(3rem,6vw,6rem)] leading-[0.95] uppercase">{item.name}</h1>
            <p className="mt-3 font-display text-3xl text-primary">{item.price}</p>
            <p className="mt-4 text-lg text-muted-foreground">{item.description}</p>
          </div>
          <section className="rounded-2xl border border-border p-5">
            <h2 className="font-display text-2xl uppercase">Allergènes possibles</h2>
            <p className="mt-2 text-muted-foreground">{ALLERGEN_HINTS[item.id] ?? "Composition à vérifier auprès du restaurant."}</p>
            <p className="mt-2 text-xs text-muted-foreground">Informations indicatives. Pour une allergie, confirmez les ingrédients et les traces possibles auprès du restaurant.</p>
          </section>
          <section>
            <h2 className="font-display text-3xl uppercase">Mes ingrédients</h2>
            <p className="mt-1 mb-3 text-sm text-muted-foreground">Décoche les ingrédients à retirer. Le prix se recalcule à chaque choix.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(INGREDIENTS[item.id] ?? []).map((ingredient) => {
                const included = !config.removed.includes(ingredient.id);
                return <label key={ingredient.id} className={`flex items-center gap-3 rounded-2xl border p-4 ${included ? "border-primary/40 bg-card" : "border-border text-muted-foreground"}`}>
                  <input type="checkbox" checked={included} onChange={(event) => toggleIngredient(ingredient.id, event.target.checked)} className="size-5 accent-primary" />
                  <span>{ingredient.label}</span>
                </label>;
              })}
            </div>
          </section>
          {(EXTRAS[item.id]?.length ?? 0) > 0 && <section>
            <h2 className="mb-3 font-display text-3xl uppercase">Compléments</h2>
            <div className="space-y-2">{EXTRAS[item.id]?.map((extra) => {
              const count = config.extras[extra.id] ?? 0;
              return <div key={extra.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
                <div className="min-w-28 flex-1"><p className="font-semibold">{extra.label}</p><p className="text-sm text-primary">+ {money(extra.amount)}</p></div>
                <div className="flex items-center gap-2 rounded-full border border-border p-1">
                  <button type="button" disabled={!count} aria-label={`Retirer ${extra.label}`} onClick={() => changeExtra(extra.id, count - 1)} className="grid size-9 place-items-center rounded-full disabled:opacity-35"><Minus className="size-4" /></button>
                  <span className="min-w-4 text-center">{count}</span>
                  <button type="button" disabled={count >= 3} aria-label={`Ajouter ${extra.label}`} onClick={() => changeExtra(extra.id, count + 1)} className="grid size-9 place-items-center rounded-full disabled:opacity-35"><Plus className="size-4" /></button>
                </div>
              </div>;
            })}</div>
          </section>}
          <p className="flex justify-between border-t border-border pt-4 text-sm text-muted-foreground" aria-live="polite"><span>Compléments par plat</span><span>+ {money(supplements)}</span></p>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl uppercase">Quantité</h2>
            <div className="flex items-center gap-3 rounded-full border border-border p-1">
              <button type="button" aria-label="Diminuer la quantité" disabled={quantity <= 1} onClick={() => { setQuantity(quantity - 1); setAdded(false); }} className="grid size-10 place-items-center rounded-full disabled:opacity-40"><Minus className="size-4" /></button>
              <span className="min-w-5 text-center font-bold">{quantity}</span>
              <button type="button" aria-label="Augmenter la quantité" disabled={quantity >= 99} onClick={() => { setQuantity(quantity + 1); setAdded(false); }} className="grid size-10 place-items-center rounded-full disabled:opacity-40"><Plus className="size-4" /></button>
            </div>
          </div>
          <div className="hidden lg:block">{action}</div>
          {added && <p role="status" className="text-sm text-muted-foreground">Ajout enregistré. <a href="/panier" className="font-semibold text-primary underline">Voir mon panier</a></p>}
        </div>
      </div>
      <section className="mt-16 border-t border-border pt-8">
        <h2 className="mb-5 font-display text-3xl uppercase">Découvrir aussi</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {catalog.filter((other) => other.id !== item.id && isAvailable(other.id)).slice(0, 4).map((other) => <a key={other.id} href={`/carte/${other.id}`} className="overflow-hidden rounded-2xl bg-card">
            <img src={other.image} alt={other.alt} loading="lazy" className="aspect-4/3 w-full object-cover" />
            <div className="flex flex-wrap justify-between gap-1 p-3"><span className="font-display text-xl uppercase">{other.name}</span><span className="text-primary">{other.price}</span></div>
          </a>)}
        </div>
      </section>
    </main>
    <Footer />
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">{action}</div>
  </>;
}

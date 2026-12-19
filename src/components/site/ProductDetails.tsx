import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { ALLERGEN_HINTS, EXTRA_CENTS, MENU_ITEMS, extraId, supportsExtra, type MenuItem } from "@/data/menu";
import { money, priceOf, useCart } from "@/lib/cart";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function ProductDetails({ item }: { item: MenuItem }) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [extra, setExtra] = useState(false);
  const [added, setAdded] = useState(false);
  const total = (priceOf(item.id) + (extra ? EXTRA_CENTS : 0)) * quantity;
  const addToCart = () => {
    add(extra ? extraId(item.id) : item.id, quantity);
    setAdded(true);
  };
  const action = <button type="button" onClick={addToCart} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 font-display text-xl uppercase text-primary-foreground hover:brightness-110 active:scale-[0.98]">
    {added ? <><Check className="size-5" /> Ajouté au panier · {money(total)}</> : <>Ajouter au panier · {money(total)} <ArrowRight className="size-5" /></>}
  </button>;
  return <>
    <Header />
    <main className="mx-auto max-w-[1400px] px-5 pt-24 pb-28 md:px-10 md:pt-32 md:pb-20">
      <a href="/#carte" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Retour à la carte</a>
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
          {supportsExtra(item.id) && <section>
            <h2 className="mb-3 font-display text-2xl uppercase">Supplément</h2>
            <label className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <input type="checkbox" checked={extra} onChange={(event) => { setExtra(event.target.checked); setAdded(false); }} className="size-5 accent-primary" />
              <span className="flex-1">Steak + cheddar</span><b className="text-primary">+ {money(EXTRA_CENTS)}</b>
            </label>
          </section>}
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
          {MENU_ITEMS.filter((other) => other.id !== item.id).slice(0, 4).map((other) => <a key={other.id} href={`/carte/${other.id}`} className="overflow-hidden rounded-2xl bg-card">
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

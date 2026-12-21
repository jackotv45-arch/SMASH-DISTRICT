import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { ORDER_KEY, money, useCart, type Order } from "@/lib/cart";
import { useRestaurant } from "@/lib/restaurant";
import { DripMark } from "./Drip";
import { SITE } from "@/data/site";

const primary = "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-display text-xl uppercase text-primary-foreground hover:brightness-110";
const field = "mt-2 w-full rounded-2xl border border-border bg-card px-4 py-3 text-foreground outline-none focus:border-primary";
const steps = ["Panier", "Livraison", "Confirmation"];

function Page({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-10 md:py-5">
        <a href="/" className="flex items-center gap-2 font-display text-2xl uppercase"><DripMark className="size-7 text-primary" />{SITE.name}</a>
        <ol aria-label="Étapes de la commande" className="flex items-center gap-3 text-xs font-semibold sm:gap-5 sm:text-sm">
          {steps.map((label, i) => <li key={label} aria-current={i === step ? "step" : undefined} className="flex items-center gap-1.5">
            <span className={`grid size-7 shrink-0 place-items-center rounded-full ${i <= step ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"}`}>{i < step ? <Check className="size-4" /> : i + 1}</span>
            <span className={i === step ? "text-foreground" : "text-muted-foreground"}>{label}</span>
          </li>)}
        </ol>
      </div>
    </header>
    <main className="mx-auto max-w-[1100px] px-5 pt-10 pb-20 md:px-10 md:pt-16">
      <h1 className="mb-8 font-display text-[clamp(3rem,7vw,5.5rem)] leading-none uppercase">{title}</h1>
      {children}
    </main>
  </div>;
}
function EmptyCart() {
  return <div className="rounded-3xl border border-border p-8 text-center"><ShoppingBag className="mx-auto mb-4 size-10 text-primary" /><p className="mb-5">Ton panier est vide.</p><a href="/carte" className={primary}>Découvrir la carte</a></div>;
}
function Summary({ subtotal, showLines = false, action }: { subtotal: number; showLines?: boolean; action?: ReactNode }) {
  const { cart, products: cartProducts, deliveryCost, freeDelivery: FREE_DELIVERY } = useCart();
  const fee = deliveryCost(subtotal);
  return <aside className="h-fit rounded-3xl bg-card p-5 md:p-7">
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="font-display text-2xl uppercase">{showLines ? "Votre commande" : "Récapitulatif"}</h2>
      {showLines && <a href="/panier" className="text-sm font-semibold text-primary">Modifier</a>}
    </div>
    {showLines ? <ul className="mb-5 space-y-3 border-b border-border pb-5">
      {cartProducts(cart).map((item) => <li key={item.id} className="flex justify-between gap-3 text-sm"><span><b className="text-primary">{item.quantity} ×</b> {item.name}{item.details.length > 0 && <small className="mt-1 block text-muted-foreground">{item.details.join(" · ")}</small>}</span><span className="shrink-0">{money(item.unitPrice * item.quantity)}</span></li>)}
    </ul> : <div className="mb-5">
      <p className="mb-3 text-sm text-muted-foreground">{subtotal >= FREE_DELIVERY ? "Livraison offerte !" : `Plus que ${money(FREE_DELIVERY - subtotal)} pour la livraison offerte.`}</p>
      <div role="progressbar" aria-label="Progression vers la livraison offerte" aria-valuemin={0} aria-valuemax={FREE_DELIVERY} aria-valuenow={Math.min(subtotal, FREE_DELIVERY)} className="h-2 overflow-hidden rounded-full bg-border">
        <div className="delivery-progress h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${Math.min(subtotal / FREE_DELIVERY, 1)})` }} />
      </div>
    </div>}
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between"><dt className="text-muted-foreground">Sous-total</dt><dd>{money(subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-muted-foreground">Livraison</dt><dd>{fee ? money(fee) : "Offerte"}</dd></div>
      <div className="flex items-center justify-between border-t border-border pt-4"><dt className="font-display text-xl uppercase">Total</dt><dd className="font-display text-3xl text-primary">{money(subtotal + fee)}</dd></div>
    </dl>
    {action && <div className="mt-5">{action}</div>}
  </aside>;
}
const columns = "grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)] lg:gap-10";
export function CartPage() {
  const { cart, subtotal, setQuantity, ready, products: cartProducts, hasUnavailable } = useCart();
  return <Page step={0} title="Votre panier">{!ready ? <p>Chargement…</p> : !subtotal ? <EmptyCart /> :
    <div className={columns}>
      <div>
        <ul className="divide-y divide-border border-y border-border">{cartProducts(cart).map((item) => {
          const qty = item.quantity;
          return <li key={item.id} className="flex gap-4 py-5 sm:gap-5">
            <img src={item.base.image} alt="" className="h-28 w-24 shrink-0 rounded-2xl object-cover sm:h-32 sm:w-28" />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-display text-2xl uppercase">{item.name}</h2><p className="text-xs text-muted-foreground">{money(item.unitPrice)} l’unité</p>{item.details.map((detail) => <p key={detail} className="text-sm text-muted-foreground">{detail}</p>)}<a href={`/carte/${item.base.id}?edit=${encodeURIComponent(item.id)}&qty=${qty}`} className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">Modifier la personnalisation</a></div><strong className="font-display text-2xl text-primary">{money(item.unitPrice * qty)}</strong></div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <button type="button" aria-label={`Retirer un ${item.name}`} onClick={() => setQuantity(item.id, qty - 1)} className="grid size-10 place-items-center rounded-full border border-border"><Minus className="size-4" /></button>
                  <span>{qty}</span>
                  <button type="button" aria-label={`Ajouter un ${item.name}`} onClick={() => setQuantity(item.id, qty + 1)} className="grid size-10 place-items-center rounded-full border border-border"><Plus className="size-4" /></button>
                </div>
                <button type="button" aria-label={`Supprimer ${item.name} du panier`} onClick={() => setQuantity(item.id, 0)} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><Trash2 className="size-4" /> Supprimer</button>
              </div>
            </div>
          </li>;
        })}</ul>
        <a href="/carte" className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Continuer mes achats</a>
      </div>
      <Summary subtotal={subtotal} action={hasUnavailable ? <p role="alert" className="text-sm text-primary">Un plat est indisponible. Retirez-le du panier pour continuer.</p> : <a href="/commande" className={primary + " w-full"}>Passer à la livraison</a>} />
    </div>
  }</Page>;
}
export function DeliveryPage() {
  const { cart, subtotal, ready, clear, products: cartProducts, deliveryCost, hasUnavailable } = useCart();
  const { recordOrder } = useRestaurant();
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subtotal || hasUnavailable) return;
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    if (!["name", "phone", "address", "city"].every((key) => read(key))) { setError("Merci de compléter les champs obligatoires."); return; }
    const order: Order = {
      number: `SD-${Date.now().toString(36).toUpperCase()}`, name: read("name"), phone: read("phone"), address: read("address"),
      city: [read("postalCode"), read("city")].filter(Boolean).join(" "), extra: read("extra"), notes: read("notes"),
      payment: read("payment") === "Carte" ? "Carte" : "Espèces",
      lines: cartProducts(cart).map((item) => ({ id: item.id, name: item.name, qty: item.quantity, price: item.unitPrice, details: item.details })),
      subtotal, fee: deliveryCost(subtotal),
    };
    try { sessionStorage.setItem(ORDER_KEY, JSON.stringify(order)); recordOrder(order); } catch { setError("Impossible d’enregistrer la commande dans ce navigateur."); return; }
    clear();
    try { localStorage.removeItem("smash-distric-cart-v1"); } catch { /* Storage may be unavailable. */ }
    window.location.assign("/confirmation");
  }
  return <Page step={1} title="Livraison">{!ready ? <p>Chargement…</p> : hasUnavailable ? <p role="alert">Un plat est indisponible. <a className="text-primary underline" href="/panier">Modifier le panier</a></p> : !subtotal ? <EmptyCart /> :
    <div className={columns}>
      <form id="delivery-form" onSubmit={submit} className="space-y-8">
        <fieldset><legend className="mb-4 font-display text-2xl uppercase">Vos coordonnées</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>Prénom et nom<input className={field} name="name" autoComplete="name" required /></label>
            <label>Téléphone<input className={field} name="phone" type="tel" placeholder="+241 …" autoComplete="tel" required /></label>
          </div>
        </fieldset>
        <fieldset className="space-y-4"><legend className="mb-4 font-display text-2xl uppercase">Adresse de livraison</legend>
          <label className="block">Numéro et rue<input className={field} name="address" autoComplete="street-address" required /></label>
          <label className="block">Bâtiment, étage, digicode <span className="text-muted-foreground">(facultatif)</span><input className={field} name="extra" autoComplete="address-line2" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>Code postal <span className="text-muted-foreground">(facultatif)</span><input className={field} name="postalCode" autoComplete="postal-code" /></label>
            <label>Ville<input className={field} name="city" defaultValue="Libreville" autoComplete="address-level2" required /></label>
          </div>
          <label className="block">Message pour le livreur <span className="text-muted-foreground">(facultatif)</span><textarea className={field} name="notes" rows={3} /></label>
        </fieldset>
        <fieldset className="space-y-3"><legend className="mb-4 font-display text-2xl uppercase">Paiement</legend>
          {([["Carte", "Carte bancaire à la livraison", "Le livreur a un terminal de paiement."], ["Espèces", "Espèces à la livraison", "Préparez l’appoint si possible."]] as const).map(([method, label, description]) =>
            <label key={method} className="flex items-center gap-3 rounded-2xl border border-border p-4">
              <input type="radio" name="payment" value={method} defaultChecked={method === "Carte"} className="accent-primary" />
              <span><b className="block">{label}</b><span className="text-sm text-muted-foreground">{description}</span></span>
            </label>)}
        </fieldset>
        {error && <p role="alert" className="text-red-400">{error}</p>}
      </form>
      <Summary subtotal={subtotal} showLines action={<><button type="submit" form="delivery-form" className={primary + " w-full"}>Confirmer la commande</button><p className="mt-3 text-sm text-muted-foreground">Paiement à la réception, rien à régler maintenant.</p></>} />
    </div>
  }</Page>;
}
export function ConfirmationPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = sessionStorage.getItem(ORDER_KEY); if (raw) setOrder(JSON.parse(raw) as Order); } catch { /* No receipt available. */ }
    setLoaded(true);
  }, []);
  return <Page step={2} title="Confirmation">{!loaded ? <p>Chargement…</p> : !order ? <p>Aucune commande à afficher. <a className="underline" href="/#carte">Retour à la carte</a></p> :
    <div className="max-w-2xl space-y-6">
      <div className="confirmation-enter rounded-3xl bg-card p-6"><Check className="mb-3 size-8 text-primary" /><h2 className="font-display text-3xl uppercase">Commande {order.number}</h2><p className="mt-2 text-muted-foreground">Récapitulatif enregistré sur cet appareil.</p></div>
      <div><h2 className="font-display text-2xl uppercase">Livraison</h2><p>{order.name}</p><p>{order.address}, {order.city}</p>{order.extra && <p>{order.extra}</p>}<p>Paiement à la livraison · {order.payment}</p></div>
      <ul className="divide-y divide-border">{order.lines.map((line) => <li key={line.id} className="flex justify-between gap-3 py-3"><span>{line.qty} × {line.name}{line.details?.map((detail) => <small key={detail} className="block text-muted-foreground">{detail}</small>)}</span><span>{money(line.qty * line.price)}</span></li>)}</ul>
      <div className="flex justify-between border-t border-border pt-4 font-bold"><span>Total, livraison comprise ({money(order.fee)})</span><span className="text-primary">{money(order.subtotal + order.fee)}</span></div>
      <a href="/" className={primary}>Retour à l’accueil</a>
    </div>
  }</Page>;
}

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { EXTRA_XAF, MENU_FILTERS, MENU_GROUPS, MENU_ITEMS, type MenuFilter, type MenuItem } from "@/data/menu";
import { formatXaf } from "@/data/pricing";
import { ScrollTrigger } from "@/lib/gsap";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { SplitHeading } from "./SplitHeading";

function Quantity({ id, name }: { id: string; name: string }) {
  const { cart, add, setQuantity } = useCart();
  const qty = cart[id] ?? 0;
  if (!qty) return <button type="button" onClick={() => add(id)} aria-label={`Ajouter ${name} au panier`} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground active:scale-95"><Plus className="size-4" /> Ajouter</button>;
  return <div className="inline-flex items-center gap-2 rounded-full border border-border p-1" aria-label={`Quantité de ${name}`}>
    <button type="button" aria-label={`Retirer un ${name}`} onClick={() => setQuantity(id, qty - 1)} className="grid size-9 place-items-center rounded-full hover:bg-card"><Minus className="size-4" /></button>
    <span className="min-w-5 text-center font-bold" aria-live="polite">{qty}</span>
    <button type="button" aria-label={`Ajouter un ${name}`} onClick={() => add(id)} className="grid size-9 place-items-center rounded-full hover:bg-card"><Plus className="size-4" /></button>
  </div>;
}
function MenuCard({ item }: { item: MenuItem }) {
  return <article className="group">
    <a href={`/carte/${item.id}`} aria-label={`Voir les détails de ${item.name}`} className="relative block aspect-4/5 w-full overflow-hidden rounded-3xl bg-card text-left">
      <img src={item.image} alt={item.alt} width={900} height={1125} loading="lazy" className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background/95 to-transparent" />
      {item.tag && <span className="absolute top-4 right-4 rounded-full bg-ketchup px-3 py-1 text-xs font-bold text-ketchup-foreground uppercase">{item.tag}</span>}
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5">
        <span className="font-display text-3xl leading-none uppercase md:text-4xl">{item.name}</span>
        <span className="shrink-0 rounded-full bg-primary px-3 py-1.5 font-display text-lg text-primary-foreground">{item.price}</span>
      </span>
    </a>
    <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
      <p className="min-w-36 flex-1 text-sm text-muted-foreground md:text-base">{item.description}</p>
      <Quantity id={item.id} name={item.name} />
    </div>
    <a href={`/carte/${item.id}`} className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline">Voir le plat <ArrowUpRight className="size-4" /></a>
  </article>;
}
export function MenuSection({ fullPage = false }: { fullPage?: boolean }) {
  const [filter, setFilter] = useState<MenuFilter>("all");
  const reduce = useReducedMotion();
  const featured = MENU_ITEMS[0]!;
  const items = fullPage
    ? MENU_ITEMS.filter((item) => filter === "all" || MENU_GROUPS[item.id] === filter)
    : MENU_ITEMS.filter((item) => ["brasier", "croustillant", "frites"].includes(item.id));
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => window.clearTimeout(t);
  }, [filter]);
  return <section id="carte" className={cn("relative scroll-mt-20", fullPage ? "pt-24 pb-24 md:pt-32" : "py-20 md:py-32")}>
    <div className="mx-auto max-w-[1400px] px-5 md:px-10">
      <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-primary uppercase md:text-sm">La carte</p>
      {fullPage ? <h1 className="font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] uppercase">Tous nos <span className="text-primary">plats.</span></h1> : <SplitHeading className="font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] uppercase">Courte. <span className="text-primary">Coulante.</span></SplitHeading>}
      {!fullPage && <div className="mt-10 grid overflow-hidden rounded-[2rem] border border-border bg-card md:grid-cols-2">
        <a href={`/carte/${featured.id}`} aria-label={`Voir les détails de ${featured.name}`} className="order-1 min-h-56 overflow-hidden md:min-h-80">
          <img src={featured.image} alt={featured.alt} className="h-64 w-full object-cover object-center transition-transform duration-700 motion-safe:hover:scale-105 md:h-full md:max-h-96" />
        </a>
        <div className="flex flex-col items-start justify-center p-6 md:p-10">
          <span className="rounded-full bg-ketchup px-3 py-1 text-xs font-bold tracking-widest text-ketchup-foreground uppercase">Burger signature</span>
          <h2 className="mt-4 font-display text-5xl leading-none uppercase md:text-7xl">{featured.name}</h2>
          <p className="mt-3 max-w-md text-muted-foreground">{featured.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4"><span className="font-display text-2xl text-primary">{featured.price}</span><Quantity id={featured.id} name={featured.name} /></div>
          <a href={`/carte/${featured.id}`} className="mt-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">Découvrir le burger <ArrowUpRight className="size-4" /></a>
        </div>
      </div>}
      {fullPage && <div className="sticky top-16 z-30 -mx-5 mt-10 bg-background/95 px-5 py-3 backdrop-blur-md md:top-20 md:-mx-10 md:px-10">
        <div role="group" aria-label="Filtrer la carte" className="flex gap-2 overflow-x-auto rounded-full border border-border p-1 sm:w-fit">
          {MENU_FILTERS.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={cn("relative isolate shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap", filter === f.id ? "text-primary-foreground" : "text-cream/75 hover:text-cream")}>
            {filter === f.id && <motion.span aria-hidden {...(reduce ? {} : { layoutId: "menu-filter-indicator" })} className="absolute inset-0 -z-10 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
            {f.label}
          </button>)}
        </div>
      </div>}
      {!fullPage && <h3 className="mt-12 font-display text-3xl uppercase md:text-4xl">À découvrir aussi</h3>}
      <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((item) => <motion.li key={item.id} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><MenuCard item={item} /></motion.li>)}
        </AnimatePresence>
      </ul>
      {fullPage ? <p className="mt-10 text-sm text-muted-foreground">Prix TTC. Supplément steak + cheddar sur les burgers de bœuf : {formatXaf(EXTRA_XAF)}.</p> : <div className="mt-10 text-center">
        <a href="/carte" className="inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 font-display text-xl uppercase text-primary-foreground hover:brightness-110">Découvrir toute la carte <ArrowUpRight className="size-5" /></a>
      </div>}
    </div>
  </section>;
}

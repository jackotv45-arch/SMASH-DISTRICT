import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { EXTRA_XAF, MENU_FILTERS, MENU_GROUPS, type MenuFilter, type MenuItem } from "@/data/menu";
import { formatXaf } from "@/data/pricing";
import { useCart } from "@/lib/cart";
import { useRestaurant } from "@/lib/restaurant";
import { cn } from "@/lib/utils";
import { SplitHeading } from "./SplitHeading";

const catalogCategories = MENU_FILTERS.filter((entry) => entry.id !== "all");
const categoryDescriptions: Record<Exclude<MenuFilter, "all">, string> = {
  beef: "Du bœuf smashé minute, une croûte caramélisée et ce cheddar qui coule.",
  chicken: "Poulet tendre au cœur, panure dorée et sauces généreuses.",
  sides: "Frites dorées et petites faims qui méritent leur propre moment.",
  shakes: "Des milkshakes onctueux pour finir sur une note douce et généreuse.",
};

function Quantity({ id, name }: { id: string; name: string }) {
  const { cart, add, setQuantity } = useCart();
  const { isAvailable } = useRestaurant();
  const qty = cart[id] ?? 0;
  if (!isAvailable(id)) return <span className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground">Indisponible</span>;
  if (!qty) return <button type="button" onClick={() => add(id)} aria-label={`Ajouter ${name} au panier`} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground active:scale-95"><Plus className="size-4" /> Ajouter</button>;
  return <div className="inline-flex items-center gap-2 rounded-full border border-border p-1" aria-label={`Quantité de ${name}`}>
    <button type="button" aria-label={`Retirer un ${name}`} onClick={() => setQuantity(id, qty - 1)} className="grid size-9 place-items-center rounded-full hover:bg-card"><Minus className="size-4" /></button>
    <span className="min-w-5 text-center font-bold" aria-live="polite">{qty}</span>
    <button type="button" aria-label={`Ajouter un ${name}`} onClick={() => add(id)} className="grid size-9 place-items-center rounded-full hover:bg-card"><Plus className="size-4" /></button>
  </div>;
}

function MenuCard({ item }: { item: MenuItem }) {
  return <article className="menu-card group">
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

function CategoryNavigation({ active, navRef }: { active: MenuFilter; navRef: RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const navBox = nav.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();
    if (linkBox.left < navBox.left || linkBox.right > navBox.right) {
      nav.scrollTo({ left: nav.scrollLeft + linkBox.left - navBox.left - 12, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }, [active, navRef]);
  return <nav ref={navRef} aria-label="Catégories de la carte" className="catalog-nav">
    {catalogCategories.map((category) => <a key={category.id} href={`#menu-${category.id}`} aria-current={active === category.id ? "location" : undefined} className={cn("catalog-nav__link", active === category.id && "is-active")}>
      {active === category.id && <motion.span aria-hidden className="catalog-nav__indicator" {...(reduce ? {} : { layoutId: "catalog-active-category" })} transition={{ type: "spring", stiffness: 380, damping: 36 }} />}
      <span className="relative">{category.label}</span>
    </a>)}
  </nav>;
}

function CatalogProduct({ item, compact, reverse }: { item: MenuItem; compact: boolean; reverse: boolean }) {
  if (compact) return <MenuCard item={item} />;
  return <article className={cn("catalog-product", reverse && "catalog-product--reverse")}>
    <a href={`/carte/${item.id}`} aria-label={`Personnaliser ${item.name}`} className="catalog-product__image">
      <img src={item.image} alt={item.alt} width={900} height={800} loading="lazy" />
    </a>
    <div className="catalog-product__body">
      {item.tag && <span className="catalog-product__tag">{item.id === "distric" ? "Burger signature" : item.tag}</span>}
      <h3 className="catalog-product__title">{item.name}</h3>
      <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">{item.description}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4"><span className="font-display text-2xl text-primary md:text-3xl">{item.price}</span><Quantity id={item.id} name={item.name} /></div>
      <a href={`/carte/${item.id}`} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary">Personnaliser <ArrowUpRight className="size-4" /></a>
    </div>
  </article>;
}

export function MenuSection({ fullPage = false }: { fullPage?: boolean }) {
  const { catalog } = useRestaurant();
  const [activeCategory, setActiveCategory] = useState<MenuFilter>("beef");
  const navRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const featured = catalog[0]!;

  useEffect(() => {
    if (!fullPage) return;
    const sections = catalogCategories.map(({ id }) => document.getElementById(`menu-${id}`));
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = (navRef.current?.getBoundingClientRect().bottom ?? 120) + 32;
      let current = catalogCategories[0]?.id ?? "beef";
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= marker) current = catalogCategories[index]!.id;
      });
      setActiveCategory(current);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.cancelAnimationFrame(frame); };
  }, [fullPage]);

  const homeItems = catalog.filter((item) => ["brasier", "croustillant", "frites"].includes(item.id));

  return <section id="carte" className={cn("relative scroll-mt-20", fullPage ? "pt-24 pb-24 md:pt-32" : "py-20 md:py-32")}>
    <div className={cn("mx-auto px-5 md:px-10", fullPage ? "max-w-[1800px]" : "max-w-[1400px]")}>
      <div className={fullPage ? "catalog-intro" : undefined}>
        <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-primary uppercase md:mb-6 md:text-sm">La carte</p>
        {fullPage ? <h1 className="catalog-title font-display text-[clamp(3.25rem,9vw,10rem)] leading-[0.91] uppercase">Tous nos <span className="text-primary">plats.</span></h1> : <SplitHeading className="font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] uppercase">Courte. <span className="text-primary">Coulante.</span></SplitHeading>}
        {fullPage && <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:mt-8 md:text-xl">Touchez une photo pour composer votre plat : ingrédients, suppléments, quantité.</p>}
      </div>
      {!fullPage && <div className="signature-panel mt-10 grid overflow-hidden rounded-[2rem] border border-border bg-card md:grid-cols-[1.2fr_.8fr]">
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
      {fullPage ? <>
        <div className="catalog-nav-wrap sticky z-30 mt-9 backdrop-blur-md"><CategoryNavigation active={activeCategory} navRef={navRef} /></div>
        <div className="catalog-layout mt-8 md:mt-14">
          <div className="catalog-sections">
            {catalogCategories.map((category, index) => {
              const items = catalog.filter((item) => MENU_GROUPS[item.id] === category.id);
              return <section id={`menu-${category.id}`} key={category.id} className="catalog-category scroll-mt-28" aria-labelledby={`heading-${category.id}`}>
                <header className="catalog-section-head mb-8 flex flex-col gap-4 border-b border-border pb-5 md:mb-10 md:flex-row md:items-end md:justify-between md:pb-7">
                  <div className="flex items-start gap-4 md:gap-6"><span className="mt-2 font-display text-lg text-primary md:text-2xl">0{index + 1}</span><h2 id={`heading-${category.id}`} className="font-display text-[clamp(3.5rem,7vw,7rem)] leading-[.85] uppercase">{category.label}</h2></div>
                  <p className="max-w-md pb-1 text-sm leading-relaxed text-muted-foreground md:text-base">{categoryDescriptions[category.id as Exclude<MenuFilter, "all">]}</p>
                </header>
                <ul className={cn("catalog-grid", category.id === "chicken" && "catalog-grid--compact")}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {items.map((item, itemIndex) => <motion.li key={item.id} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><CatalogProduct item={item} compact={category.id === "chicken"} reverse={item.id === "brasier" || category.id === "shakes" || itemIndex % 2 === 1} /></motion.li>)}
                  </AnimatePresence>
                </ul>
              </section>;
            })}
            <p className="mt-10 text-sm text-muted-foreground">Prix TTC. Supplément steak + cheddar sur les burgers de bœuf : {formatXaf(EXTRA_XAF)}.</p>
          </div>
        </div>
      </> : <>
        <h3 className="mt-12 font-display text-3xl uppercase md:text-4xl">À découvrir aussi</h3>
        <ul className="mt-6 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>{homeItems.map((item) => <motion.li key={item.id} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><MenuCard item={item} /></motion.li>)}</AnimatePresence>
        </ul>
        <div className="mt-10 text-center"><a href="/carte" className="inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 font-display text-xl uppercase text-primary-foreground hover:brightness-110">Découvrir toute la carte <ArrowUpRight className="size-5" /></a></div>
      </>}
    </div>
  </section>;
}

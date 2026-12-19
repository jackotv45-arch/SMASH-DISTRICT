import { useEffect, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { MENU_FILTERS, MENU_ITEMS, type MenuItem } from "@/data/menu";
import { ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { SplitHeading } from "./SplitHeading";
import { useCart } from "@/lib/cart";
import { Check, Plus } from "lucide-react";

function MenuCard({ item, index }: { item: MenuItem; index: number }) {
  const { add, cart } = useCart();
  const quantity = cart[item.id] ?? 0;
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 18 });
  const sry = useSpring(ry, { stiffness: 180, damping: 18 });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 9);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 9);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.li
      layout={!reduce}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.article
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
        className="group relative"
      >
        <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-card">
          <img
            src={item.image}
            alt={item.alt}
            width={900}
            height={1125}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background/95 to-transparent"
          />
          <span className="absolute top-4 left-4 font-display text-lg text-cream/70">
            {String(index + 1).padStart(2, "0")}
          </span>
          {item.tag && (
            <span className="absolute top-4 right-4 -rotate-3 rounded-full bg-ketchup px-3 py-1 text-xs font-bold tracking-wider text-ketchup-foreground uppercase">
              {item.tag}
            </span>
          )}
          <div className="absolute inset-x-0 bottom-0 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 p-5">
            <h3 className="font-display text-3xl leading-none uppercase md:text-4xl">
              {item.name}
            </h3>
            <span className="shrink-0 rounded-full bg-primary px-3 py-1.5 font-display text-lg text-primary-foreground transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-3">
              {item.price}
            </span>
          </div>
        </div>
        <p className="mt-4 px-1 text-sm text-muted-foreground md:text-base">{item.description}</p>
        <button type="button" onClick={() => add(item.id)} aria-label={`Ajouter ${item.name} au panier`} className={cn("mt-3 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-semibold active:scale-95", quantity ? "border-border text-cream hover:border-primary" : "border-primary bg-primary text-primary-foreground hover:brightness-110")}>
          {quantity ? <><Check className="size-4" /> Ajouté · {quantity}</> : <><Plus className="size-4" /> Ajouter</>}
        </button>
      </motion.article>
    </motion.li>
  );
}

export function MenuSection() {
  const [filter, setFilter] = useState<(typeof MENU_FILTERS)[number]["id"]>("all");
  const items = MENU_ITEMS.filter((i) => filter === "all" || i.category === filter);

  // The grid changes height with the filter: let the scroll animations below re-measure.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => window.clearTimeout(t);
  }, [filter]);

  return (
    <section id="carte" className="relative py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-primary uppercase md:text-sm">
              La carte
            </p>
            <SplitHeading className="font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] uppercase">
              Courte. <span className="text-primary">Coulante.</span>
            </SplitHeading>
          </div>
          <div
            role="group"
            aria-label="Filtrer la carte"
            className="flex w-full gap-1 overflow-x-auto rounded-full border border-border p-1 sm:w-fit"
          >
            {MENU_FILTERS.map((f) => {
              const active = f.id === filter;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "relative shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors md:px-5",
                    active ? "text-primary-foreground" : "text-cream/75 hover:text-cream",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="menu-filter-pill"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <ul
          data-reveal
          className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-16 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item, i) => (
              <MenuCard key={item.id} item={item} index={i} />
            ))}
          </AnimatePresence>
        </ul>
        <p className="mt-10 text-sm text-muted-foreground">
          Prix TTC. Supplément steak + cheddar : 3 €. Option végétarienne sur tous les burgers.
        </p>
      </div>
    </section>
  );
}

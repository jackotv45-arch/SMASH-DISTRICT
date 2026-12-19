import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Minus, Plus, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ALLERGEN_HINTS, EXTRA_CENTS, extraId, supportsExtra, type MenuItem } from "@/data/menu";
import { money, priceOf, useCart } from "@/lib/cart";

export function ProductDetails({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [extra, setExtra] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const reduce = useReducedMotion();
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const body = document.body;
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow };
    const y = window.scrollY;
    Object.assign(body.style, { position: "fixed", top: `-${y}px`, width: "100%", overflow: "hidden" });
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
      if (event.key !== "Tab") return;
      const elements = dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href]");
      if (!elements?.length) return;
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", keydown);
    return () => {
      Object.assign(body.style, previous);
      window.scrollTo(0, y);
      previousFocus?.focus({ preventScroll: true });
      window.removeEventListener("keydown", keydown);
    };
  }, []);
  if (typeof document === "undefined") return null;
  const unit = priceOf(item.id) + (extra ? EXTRA_CENTS : 0);
  return createPortal(
    <div className="fixed inset-0 z-[1100] flex items-end justify-center bg-black/70 md:items-center md:p-6" onClick={onClose}>
      <motion.div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="product-title" onClick={(event) => event.stopPropagation()}
        initial={reduce ? false : { opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
        className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl bg-background pb-[env(safe-area-inset-bottom)] text-foreground shadow-2xl md:rounded-3xl">
        <div className="relative">
          <img src={item.image} alt={item.alt} className="h-48 w-full object-cover object-center sm:h-64" />
          <button type="button" aria-label="Fermer les détails" onClick={onClose} className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-ink text-cream"><X className="size-5" /></button>
        </div>
        <div className="space-y-5 p-5 md:p-8">
          <div className="flex items-start justify-between gap-3"><h2 id="product-title" className="font-display text-4xl uppercase">{item.name}</h2><span className="font-display text-2xl text-primary">{item.price}</span></div>
          <p className="text-muted-foreground">{item.description}</p>
          <div className="rounded-2xl border border-border p-4"><h3 className="font-semibold">Allergènes possibles</h3><p className="mt-1 text-sm text-muted-foreground">{ALLERGEN_HINTS[item.id] ?? "Composition à vérifier auprès du restaurant."}</p><p className="mt-2 text-xs text-muted-foreground">Informations indicatives. Pour une allergie, confirmez les ingrédients et les traces possibles auprès du restaurant.</p></div>
          {supportsExtra(item.id) && <label className="flex items-center gap-3 rounded-2xl border border-border p-4"><input type="checkbox" checked={extra} onChange={(event) => setExtra(event.target.checked)} className="size-5 accent-primary" /><span className="flex-1">Supplément steak + cheddar</span><b className="text-primary">+ {money(EXTRA_CENTS)}</b></label>}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-border p-1">
              <button type="button" aria-label="Diminuer la quantité" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="grid size-10 place-items-center rounded-full disabled:opacity-40"><Minus className="size-4" /></button>
              <span className="min-w-5 text-center font-bold">{quantity}</span>
              <button type="button" aria-label="Augmenter la quantité" disabled={quantity >= 99} onClick={() => setQuantity(quantity + 1)} className="grid size-10 place-items-center rounded-full disabled:opacity-40"><Plus className="size-4" /></button>
            </div>
            <button type="button" onClick={() => { add(extra ? extraId(item.id) : item.id, quantity); onClose(); }} className="flex-1 rounded-full bg-primary px-5 py-3 font-display text-xl uppercase text-primary-foreground">Ajouter · {money(unit * quantity)}</button>
          </div>
        </div>
      </motion.div>
    </div>, document.body
  );
}

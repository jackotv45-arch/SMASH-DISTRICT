import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { money, useCart } from "@/lib/cart";

export function CartBar() {
  const { count, subtotal } = useCart();
  const reduce = useReducedMotion();
  if (!count || typeof document === "undefined") return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <motion.div initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }} className="pointer-events-auto w-full max-w-2xl">
      <Link to="/panier" className="flex w-full items-center gap-3 rounded-full bg-primary p-2 pr-5 text-primary-foreground shadow-xl sm:gap-4 sm:pr-8">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-cream sm:size-14"><ShoppingBag className="size-5 sm:size-6" /></span>
        <span className="flex-1 font-display text-lg leading-tight uppercase sm:text-2xl">Voir mon panier · {count}</span>
        <motion.span key={subtotal} initial={reduce ? false : { scale: 0.92 }} animate={{ scale: 1 }} aria-live="polite" className="shrink-0 font-display text-lg sm:text-2xl">{money(subtotal)}</motion.span>
      </Link></motion.div>
    </div>, document.body
  );
}

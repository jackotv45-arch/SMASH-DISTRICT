import { ShoppingBag, ArrowRight } from "lucide-react";
import { money, useCart } from "@/lib/cart";

export function CartBar() {
  const { count, subtotal } = useCart();
  if (!count) return null;
  return <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
    <a href="/panier" className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground">
      <span className="flex items-center gap-2"><ShoppingBag className="size-5" /> Voir mon panier</span>
      <span className="flex items-center gap-2">{money(subtotal)} <ArrowRight className="size-4" /></span>
    </a>
  </div>;
}

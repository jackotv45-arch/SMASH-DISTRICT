import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/data/site";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { DripMark } from "./Drip";
import { MeltButton } from "./MeltButton";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (desktop.matches) setOpen(false); };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 border-b border-transparent", open ? "border-border bg-background" : scrolled ? "border-border bg-background/95 backdrop-blur-md" : "bg-background/40")}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-4 md:h-20 md:gap-4 md:px-10">
        <a href="/#top" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-1.5 font-display text-xl tracking-wide uppercase sm:gap-2 sm:text-2xl">
          <DripMark className="size-6 text-primary sm:size-7" />{SITE.name}
        </a>
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-9 text-sm font-medium">
            {NAV_LINKS.map((l) => <li key={l.href}><a href={`/${l.href}`} className="text-cream/80 hover:text-primary">{l.label}</a></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <MeltButton href="/#livraison" size="md" className="hidden sm:inline-flex">Se faire livrer</MeltButton>
          <a href="/panier" aria-label={`Panier, ${count} articles`} className="relative grid size-11 place-items-center rounded-full border border-border text-cream hover:border-primary">
            <ShoppingBag className="size-5" /><span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">{count}</span>
          </a>
          <button type="button" className="grid size-11 place-items-center rounded-full border border-border lg:hidden" aria-expanded={open} aria-controls="menu-mobile" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && <nav id="menu-mobile" aria-label="Navigation mobile" className="absolute top-full right-0 left-0 h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-background px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:h-[calc(100dvh-5rem)] lg:hidden">
        <ul>{NAV_LINKS.map((l, i) => <li key={l.href} className="border-b border-border"><a href={`/${l.href}`} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-4 font-display text-4xl uppercase sm:text-5xl">{l.label}<span className="font-sans text-sm text-primary">0{i + 1}</span></a></li>)}</ul>
        <a href="/panier" className="mt-5 block rounded-full bg-primary px-6 py-3 text-center font-bold text-primary-foreground">Voir mon panier · {count}</a>
      </nav>}
    </header>
  );
}

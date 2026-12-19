import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/data/site";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { DripMark } from "./Drip";
import { MeltButton } from "./MeltButton";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const navigateFromMenu = (event: MouseEvent<HTMLAnchorElement>, hash: string) => {
    setOpen(false);
    if (window.location.pathname !== "/" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.requestAnimationFrame(() => {
      void navigate({ to: "/", hash: hash.slice(1) });
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
  };
  const { count } = useCart();
  useEffect(() => {
    let frame = 0;
    let last = window.scrollY > 40;
    const update = () => {
      frame = 0;
      const next = window.scrollY > 40;
      if (next !== last) { last = next; setScrolled(next); }
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow };
    const scrollY = window.scrollY;
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const controls = panel.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!controls?.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (desktop.matches) setOpen(false); };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      Object.assign(body.style, previous);
      window.scrollTo(0, scrollY);
      trigger.current?.focus({ preventScroll: true });
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 border-b border-transparent", open ? "border-border bg-background" : scrolled ? "border-border bg-background/95 lg:backdrop-blur-md" : "bg-background/40")}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-4 md:h-20 md:gap-4 md:px-10">
        <Link to="/" hash="top" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-1.5 font-display text-xl tracking-wide uppercase sm:gap-2 sm:text-2xl">
          <DripMark className="size-6 text-primary sm:size-7" />{SITE.name}
        </Link>
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-9 text-sm font-medium">
            {NAV_LINKS.map((l) => <li key={l.href}><Link to="/" hash={l.href.slice(1)} className="text-cream/80 transition-colors duration-200 hover:text-primary">{l.label}</Link></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <MeltButton href="/#livraison" size="md" className="hidden sm:inline-flex">Se faire livrer</MeltButton>
          <Link to="/panier" aria-label={`Panier, ${count} articles`} className="relative grid size-11 place-items-center rounded-full border border-border text-cream hover:border-primary">
            <ShoppingBag className="size-5" />{count > 0 && <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-ketchup px-1 text-xs font-bold text-ketchup-foreground">{count}</span>}
          </Link>
          <button ref={trigger} type="button" className="grid size-11 place-items-center rounded-full border border-border lg:hidden" aria-expanded={open} aria-controls="menu-mobile" aria-label="Ouvrir le menu" onClick={() => setOpen(true)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && typeof document !== "undefined" && createPortal(
        <div ref={panel} id="menu-mobile" role="dialog" aria-modal="true" aria-label="Menu mobile" className="fixed inset-0 z-[1000] flex h-dvh flex-col overflow-hidden bg-background text-cream pt-[env(safe-area-inset-top)]">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4 md:h-20 md:px-10">
            <Link to="/" hash="top" onClick={(event) => navigateFromMenu(event, "#top")} className="flex items-center gap-2 font-display text-2xl uppercase"><DripMark className="size-7 text-primary" />{SITE.name}</Link>
            <button type="button" aria-label="Fermer le menu" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full border border-border"><X className="size-5" /></button>
          </div>
          <nav aria-label="Navigation mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-10">
            <ul>{NAV_LINKS.map((l, i) => <li key={l.href} className="border-b border-border"><Link to="/" hash={l.href.slice(1)} onClick={(event) => navigateFromMenu(event, l.href)} className="flex items-baseline justify-between gap-3 py-5 font-display text-[clamp(2rem,9vw,3rem)] leading-none uppercase">{l.label}<span className="font-sans text-sm text-primary">0{i + 1}</span></Link></li>)}</ul>
            <Link to="/panier" onClick={() => setOpen(false)} className="mt-6 flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"><ShoppingBag className="size-5" /> Voir mon panier · {count}</Link>
          </nav>
        </div>, document.body
      )}
    </header>
  );
}

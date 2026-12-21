import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  Activity, ArrowLeft, BarChart3, Bike, Check, ChevronRight, ClipboardList, Download,
  LayoutDashboard, Package, Pencil, Search, ShoppingBag, Store, Wallet, X,
} from "lucide-react";
import { formatXaf, xafFromPrice } from "@/data/pricing";
import { ORDER_STATUSES, STATUS_LABELS, useRestaurant, type ManagedOrder, type OrderStatus, type ProductEdit } from "@/lib/restaurant";
import type { MenuItem } from "@/data/menu";

type Tab = "dashboard" | "orders" | "menu" | "delivery" | "activity";
const tabs = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard, title: "Le tableau", accent: "de bord." },
  { id: "orders", label: "Commandes", icon: ClipboardList, title: "Suivi des", accent: "commandes." },
  { id: "menu", label: "Carte", icon: Package, title: "Gestion de", accent: "la carte." },
  { id: "delivery", label: "Livraison", icon: Bike, title: "Paramètres de", accent: "livraison." },
  { id: "activity", label: "Journal", icon: Activity, title: "Journal", accent: "d’activité." },
] as const;
const dayKey = (date: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Libreville", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const dateTime = (date: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Libreville", dateStyle: "short", timeStyle: "short" }).format(new Date(date));
const total = (order: ManagedOrder) => order.subtotal + order.fee;
const panel = "admin-panel border border-border bg-card p-5 md:p-7";
const field = "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-foreground outline-none focus:border-primary";
const button = "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110";
const secondary = "inline-flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold hover:border-primary";

function Badge({ status }: { status: OrderStatus }) {
  const colors: Record<OrderStatus, string> = {
    nouvelle: "bg-primary/15 text-primary", preparation: "bg-orange-400/15 text-orange-300",
    livraison: "bg-sky-400/15 text-sky-300", terminee: "bg-emerald-400/15 text-emerald-300", annulee: "bg-red-400/15 text-red-300",
  };
  return <span className={"inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold " + colors[status]}>{STATUS_LABELS[status]}</span>;
}
function Metric({ icon, label, value, note }: { icon: ReactNode; label: string; value: string | number; note: string }) {
  return <div className="admin-metric"><span className="admin-metric-icon">{icon}</span>
    <p className="font-display text-3xl uppercase leading-none text-cream md:text-4xl">{value}</p>
    <p className="mt-2 text-sm text-foreground">{label}</p>
    <p className="mt-1 text-xs text-muted-foreground">{note}</p></div>;
}
function OrderTable({ orders, onOpen }: { orders: ManagedOrder[]; onOpen: (number: string) => void }) {
  return <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-2 py-3">Commande</th><th className="px-2 py-3">Client</th><th className="px-2 py-3">Date</th><th className="px-2 py-3">Total</th><th className="px-2 py-3">Statut</th><th><span className="sr-only">Détails</span></th></tr></thead>
    <tbody>{orders.map((order) => <tr key={order.number} className="border-b border-border/60 last:border-0">
      <td className="px-2 py-4 font-semibold text-primary">{order.number}{order.example && <small className="ml-1 text-muted-foreground">· exemple</small>}</td>
      <td className="px-2 py-4">{order.name}</td><td className="whitespace-nowrap px-2 py-4 text-muted-foreground">{dateTime(order.createdAt)}</td>
      <td className="whitespace-nowrap px-2 py-4 font-semibold">{formatXaf(total(order))}</td><td className="px-2 py-4"><Badge status={order.status} /></td>
      <td><button type="button" aria-label={"Voir " + order.number} onClick={() => onOpen(order.number)} className="grid size-9 place-items-center rounded-full hover:bg-background"><ChevronRight size={18} /></button></td>
    </tr>)}</tbody>
  </table>{orders.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">Aucune commande pour le moment.</p>}</div>;
}
function Dashboard({ onOpen, run }: { onOpen: (number: string) => void; run: (fn: () => void, message: string) => boolean }) {
  const { data, addExamples } = useRestaurant();
  const today = dayKey(new Date());
  const todays = data.orders.filter((o) => dayKey(new Date(o.createdAt)) === today && o.status !== "annulee");
  const revenue = todays.reduce((sum, o) => sum + total(o), 0);
  const pending = data.orders.filter((o) => ["nouvelle", "preparation", "livraison"].includes(o.status)).length;
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.now() - (6 - index) * 86400000);
    const key = dayKey(date);
    const amount = data.orders.filter((o) => o.status !== "annulee" && dayKey(new Date(o.createdAt)) === key).reduce((sum, o) => sum + total(o), 0);
    return { key, amount, label: new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Libreville", weekday: "short" }).format(date) };
  });
  const max = Math.max(...days.map((d) => d.amount), 1);
  return <div className="space-y-6">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric icon={<Wallet size={21} />} label="Montant des commandes du jour" value={formatXaf(revenue)} note="Hors annulations" />
      <Metric icon={<ShoppingBag size={21} />} label="Commandes du jour" value={todays.length} note="Hors annulations" />
      <Metric icon={<ClipboardList size={21} />} label="À traiter" value={pending} note="Toutes les dates" />
      <Metric icon={<BarChart3 size={21} />} label="Panier moyen du jour" value={formatXaf(todays.length ? Math.round(revenue / todays.length) : 0)} note="Livraison comprise" />
    </div>
    <section className={panel}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Activité</p><h2 className="mt-1 font-display text-3xl uppercase">7 derniers jours</h2></div><span className="text-sm text-muted-foreground">Montants en XAF</span></div>
      <div className="mt-8 flex h-48 items-end gap-2 md:gap-5" aria-label="Montants des commandes sur sept jours">
        {days.map((d, index) => <div key={d.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
          <span className="text-center text-[10px] text-muted-foreground md:text-xs">{formatXaf(d.amount)}</span>
          <div className="flex w-full flex-1 items-end rounded-t-lg bg-background/50"><div className="admin-chart-bar w-full rounded-t-lg bg-primary" style={{ height: d.amount ? Math.max(4, d.amount / max * 100) + "%" : "2px", animationDelay: `${index * 35}ms` }} /></div>
          <span className="text-xs capitalize text-muted-foreground">{d.label}</span>
        </div>)}
      </div>
    </section>
    <section className={panel}><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl uppercase">Dernières commandes</h2>
      {!data.orders.some((o) => o.example) && <button type="button" className={secondary} onClick={() => run(addExamples, "Exemples chargés.")}>Charger des exemples</button>}</div>
      <OrderTable orders={[...data.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)} onOpen={onOpen} />
    </section>
  </div>;
}
function exportOrders(orders: ManagedOrder[]) {
  const rows = [["Numéro", "Date", "Statut", "Total XAF", "Exemple"], ...orders.map((o) => [o.number, dateTime(o.createdAt), STATUS_LABELS[o.status], String(total(o)), o.example ? "Oui" : "Non"])];
  const csv = rows.map((row) => row.map((cell) => '"' + cell.replace(/"/g, '""') + '"').join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = "smash-distric-commandes.csv"; link.click(); URL.revokeObjectURL(url);
}
function Orders({ selected, setSelected, run }: { selected: string | null; setSelected: (id: string | null) => void; run: (fn: () => void, message: string) => void }) {
  const { data, setStatus } = useRestaurant();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const orders = [...data.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const filtered = orders.filter((o) => (filter === "all" || o.status === filter) && [o.number, o.name].some((s) => s.toLowerCase().includes(query.toLowerCase().trim())));
  const current = orders.find((o) => o.number === selected);
  return <div className="space-y-5">
    {current && <section className={panel}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Détail</p><h2 className="font-display text-3xl uppercase">{current.number}</h2></div>
        <button type="button" className={secondary} onClick={() => setSelected(null)}><X size={16} /> Fermer</button></div>
      <div className="grid gap-5 md:grid-cols-2"><div><h3 className="font-semibold">Client et livraison</h3><p className="mt-2 text-sm text-muted-foreground">{current.name} · {current.phone || "Sans téléphone"}</p>
        <p className="text-sm text-muted-foreground">{current.address}, {current.city}</p>{current.extra && <p className="text-sm text-muted-foreground">{current.extra}</p>}
        {current.notes && <p className="mt-2 text-sm">Note · {current.notes}</p>}<p className="mt-2 text-sm">Paiement · {current.payment}</p></div>
        <label className="text-sm font-semibold">Statut<select className={field + " mt-2"} value={current.status} onChange={(e) => run(() => setStatus(current.number, e.target.value as OrderStatus), "Statut mis à jour.")}>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label></div>
      <ul className="mt-5 divide-y divide-border border-y border-border">{current.lines.map((line) => <li key={line.id} className="flex justify-between gap-3 py-3 text-sm">
        <span>{line.qty} × {line.name}{line.details?.map((d) => <small key={d} className="block text-muted-foreground">{d}</small>)}</span><span>{formatXaf(line.qty * line.price)}</span></li>)}</ul>
      <p className="mt-4 text-right font-display text-2xl text-primary">Total · {formatXaf(total(current))}</p>
    </section>}
    <section className={panel}><div className="mb-5 flex flex-wrap items-center gap-3">
      <label className="flex min-w-44 flex-1 items-center gap-2 rounded-xl border border-border bg-background px-3"><Search size={17} className="text-muted-foreground" /><input className="w-full bg-transparent py-2.5 outline-none" placeholder="Rechercher une commande" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <select aria-label="Filtrer par statut" className={field + " w-auto"} value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Tous les statuts</option>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select>
      <button type="button" className={secondary} onClick={() => exportOrders(filtered)}><Download size={16} /> Exporter</button>
    </div><OrderTable orders={filtered} onOpen={setSelected} /></section>
  </div>;
}

function ProductEditor({ item, available, save, close }: { item: MenuItem; available: boolean; save: (edit: ProductEdit) => void; close: () => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    save({ name: String(form.get("name")).trim(), description: String(form.get("description")).trim(),
      price: Number(form.get("price")), available: form.get("available") === "on" });
  }
  return <form onSubmit={submit} className={panel + " space-y-4"}>
    <div className="flex items-center justify-between"><h2 className="font-display text-3xl uppercase">Modifier le plat</h2><button type="button" className={secondary} onClick={close}><X size={16} /> Fermer</button></div>
    <label className="block text-sm font-semibold">Nom<input name="name" defaultValue={item.name} required maxLength={80} className={field + " mt-2"} /></label>
    <label className="block text-sm font-semibold">Description<textarea name="description" defaultValue={item.description} required rows={3} className={field + " mt-2"} /></label>
    <label className="block text-sm font-semibold">Prix en XAF<input name="price" type="number" min="1" step="1" defaultValue={xafFromPrice(item.price)} required className={field + " mt-2"} /></label>
    <label className="flex items-center gap-3 text-sm"><input name="available" type="checkbox" defaultChecked={available} className="size-5 accent-primary" /> Disponible à la commande</label>
    <button className={button} type="submit"><Check size={17} /> Enregistrer</button>
  </form>;
}
function MenuManager({ run }: { run: (fn: () => void, message: string) => boolean }) {
  const { catalog, isAvailable, updateProduct } = useRestaurant();
  const [editing, setEditing] = useState<string | null>(null);
  const item = catalog.find((p) => p.id === editing);
  return <div className="space-y-5">
    {item && <ProductEditor key={item.id} item={item} available={isAvailable(item.id)} close={() => setEditing(null)} save={(edit) => {
      if (run(() => updateProduct(item.id, edit), "Plat enregistré.")) setEditing(null);
    }} />}
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{catalog.map((product) => <article key={product.id} className="overflow-hidden rounded-3xl border border-border bg-card">
      <img src={product.image} alt="" loading="lazy" className="aspect-video w-full object-cover" />
      <div className="space-y-3 p-5"><div className="flex items-start justify-between gap-2"><h2 className="font-display text-2xl uppercase">{product.name}</h2><span className="whitespace-nowrap font-semibold text-primary">{product.price}</span></div>
        <p className="text-sm text-muted-foreground">{product.description}</p>
        <div className="flex flex-wrap items-center justify-between gap-2"><span className={isAvailable(product.id) ? "text-xs text-emerald-300" : "text-xs text-red-300"}>{isAvailable(product.id) ? "Disponible" : "Indisponible"}</span>
          <button type="button" className={secondary} onClick={() => setEditing(product.id)}><Pencil size={15} /> Modifier</button></div>
      </div></article>)}</div>
  </div>;
}
function DeliveryManager({ run }: { run: (fn: () => void, message: string) => void }) {
  const { data, updateSettings } = useRestaurant();
  const settings = data.settings;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(() => updateSettings({ deliveryFee: Number(form.get("fee")), freeDelivery: Number(form.get("threshold")) }), "Tarifs de livraison enregistrés.");
  }
  return <form key={settings.deliveryFee + "-" + settings.freeDelivery} onSubmit={submit} className={panel + " max-w-xl space-y-5"}>
    <div><h2 className="font-display text-3xl uppercase">Tarifs</h2><p className="mt-2 text-sm text-muted-foreground">Ces montants sont repris dans le panier et sur la page de livraison.</p></div>
    <label className="block text-sm font-semibold">Frais de livraison (XAF)<input name="fee" type="number" min="0" step="1" required defaultValue={settings.deliveryFee} className={field + " mt-2"} /></label>
    <label className="block text-sm font-semibold">Livraison offerte dès (XAF)<input name="threshold" type="number" min="1" step="1" required defaultValue={settings.freeDelivery} className={field + " mt-2"} /></label>
    <button type="submit" className={button}><Check size={17} /> Enregistrer</button>
  </form>;
}
function Journal() {
  const { data } = useRestaurant();
  return <section className={panel}><h2 className="mb-4 font-display text-3xl uppercase">Historique</h2>
    {data.activity.length ? <ul className="divide-y divide-border">{data.activity.map((entry) => <li key={entry.id} className="flex flex-wrap justify-between gap-2 py-4 text-sm">
      <span>{entry.message}{entry.example && <small className="ml-2 text-muted-foreground">Exemple</small>}</span><time dateTime={entry.at} className="text-muted-foreground">{dateTime(entry.at)}</time>
    </li>)}</ul> : <p className="py-8 text-sm text-muted-foreground">Les actions de gestion apparaîtront ici.</p>}
  </section>;
}
export function AdminPage() {
  const { data, ready, removeExamples } = useRestaurant();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [selected, setSelected] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const activeTab = tabs.find((t) => t.id === tab)!;
  const activeIndex = tabs.findIndex((t) => t.id === tab);
  const run = (fn: () => void, message: string) => {
    try { fn(); setNotice(message); return true; } catch { setNotice("Impossible d’enregistrer dans ce navigateur."); return false; }
  };
  const openOrder = (id: string) => { setSelected(id); setTab("orders"); };
  const navigate = (next: Tab) => { setTab(next); setSelected(null); setNotice(""); };
  const nav = <nav aria-label="Gestion du restaurant" className="admin-nav" style={{ "--active-index": activeIndex } as CSSProperties}>
    <span className="admin-nav-indicator" aria-hidden="true" />
    {tabs.map((t) => <button key={t.id} type="button" onClick={() => navigate(t.id)} aria-current={tab === t.id ? "page" : undefined}
      className="admin-nav-button">
      <t.icon size={19} /> {t.label}</button>)}
  </nav>;
  return <div className="admin-shell min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
    <aside className="admin-sidebar border-b border-border p-4 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:p-5">
      <a href="/" className="mb-5 flex items-center gap-3 lg:mb-10"><span className="grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground"><Store size={22} /></span>
        <span><strong className="block font-display text-2xl leading-none uppercase">Smash Distric</strong><small className="text-xs text-muted-foreground">Espace de gestion</small></span></a>
      <p className="admin-nav-label">Administration</p>
      {nav}
      <a href="/" className="mt-8 hidden items-center gap-2 px-4 text-sm text-muted-foreground hover:text-primary lg:inline-flex"><ArrowLeft size={16} /> Retour au site</a>
    </aside>
    <main className="min-w-0 px-4 py-7 md:px-8 md:py-10 xl:px-12">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-3"><div key={tab} className="admin-heading">
          <p className="admin-kicker"><span aria-hidden="true" /> {String(activeIndex + 1).padStart(2, "0")} / {activeTab.label}</p>
          <h1 className="mt-3 font-display text-[clamp(2.5rem,5vw,5rem)] leading-[.98] uppercase"><span className="block">{activeTab.title}</span>{" "}<span className="block text-primary">{activeTab.accent}</span></h1></div>
          <a href="/" className={secondary + " lg:hidden"}><ArrowLeft size={16} /> Site</a></header>
        <p className="mb-5 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">Espace local · Les données sont enregistrées dans ce navigateur. Elles ne sont pas partagées entre appareils.</p>
        {data.orders.some((o) => o.example) && <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
          <span>Des commandes d’exemple sont incluses dans les chiffres.</span><button type="button" className={secondary} onClick={() => run(removeExamples, "Exemples retirés.")}>Retirer les exemples</button></div>}
        {notice && <p role="status" className="mb-4 text-sm text-primary">{notice}</p>}
        <div key={tab} className="admin-view">{!ready ? <p>Chargement…</p> : tab === "dashboard" ? <Dashboard onOpen={openOrder} run={run} /> :
          tab === "orders" ? <Orders selected={selected} setSelected={setSelected} run={run} /> :
          tab === "menu" ? <MenuManager run={run} /> : tab === "delivery" ? <DeliveryManager run={run} /> : <Journal />}</div>
      </div>
    </main>
  </div>;
}

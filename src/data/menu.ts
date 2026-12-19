export type MenuCategory = "burgers" | "extras";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  category: MenuCategory;
  image: string;
  alt: string;
  tag?: string;
}

export type MenuFilter = "all" | "beef" | "chicken" | "sides" | "shakes";
export const MENU_FILTERS: { id: MenuFilter; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "beef", label: "Burgers" },
  { id: "chicken", label: "Chicken" },
  { id: "sides", label: "Sides" },
  { id: "shakes", label: "Milkshakes" },
];

export const MENU_GROUPS: Record<string, Exclude<MenuFilter, "all">> = {
  distric: "beef", brasier: "beef", croustillant: "chicken",
  tenders: "chicken", frites: "sides", milkshake: "shakes",
};
export const ALLERGEN_HINTS: Record<string, string> = {
  distric: "Gluten, lait. La sauce peut aussi contenir des œufs ou de la moutarde.",
  brasier: "Gluten, lait. Vérifier la composition de la sauce et du pepper jack.",
  croustillant: "Gluten, œufs, moutarde. Vérifier la marinade et la panure.",
  frites: "Lait. Vérifier la sauce cheddar et les traces liées à la cuisson.",
  tenders: "Gluten, œufs possibles. Vérifier la panure et le dip.",
  milkshake: "Lait, gluten possibles. Vérifier la composition du biscuit.",
};
export const EXTRA_CENTS = 300;
export const supportsExtra = (id: string) => id === "distric" || id === "brasier";
export const extraId = (id: string) => `${id}-supplement`;
export const centsFromPrice = (price: string) => Math.round(Number(price.replace(/[^\d,]/g, "").replace(",", ".")) * 100);
export const MENU_ITEMS: MenuItem[] = [
  {
    id: "distric",
    name: "Le Distric",
    description: "Double smash, double cheddar fondu, pickles, salade, sauce maison.",
    price: "11,90 €",
    category: "burgers",
    image: "/media/burger-classic.webp",
    alt: "Double smash burger au cheddar fondu",
    tag: "Best-seller",
  },
  {
    id: "brasier",
    name: "Le Brasier",
    description: "Pepper jack, jalapeños, oignons frits, sauce piment fumé.",
    price: "12,90 €",
    category: "burgers",
    image: "/media/burger-spicy.webp",
    alt: "Smash burger épicé aux jalapeños",
    tag: "Épicé",
  },
  {
    id: "croustillant",
    name: "Le Croustillant",
    description: "Poulet frit mariné, coleslaw, pickles, miel-moutarde.",
    price: "11,50 €",
    category: "burgers",
    image: "/media/burger-chicken.webp",
    alt: "Burger au poulet frit croustillant",
  },
  {
    id: "frites",
    name: "Frites Cheddar",
    description: "Frites fraîches avec la peau, sauce cheddar, ciboulette.",
    price: "5,50 €",
    category: "extras",
    image: "/media/fries.webp",
    alt: "Cornet de frites nappées de sauce cheddar",
  },
  {
    id: "tenders",
    name: "Tenders",
    description: "Cinq pièces de poulet croustillant, dip barbecue fumé.",
    price: "7,90 €",
    category: "extras",
    image: "/media/tenders.webp",
    alt: "Tenders de poulet et sauce barbecue",
  },
  {
    id: "milkshake",
    name: "Milkshake Caramel",
    description: "Vanille, caramel beurre salé, éclats de biscuit.",
    price: "5,90 €",
    category: "extras",
    image: "/media/milkshake.webp",
    alt: "Milkshake vanille au caramel beurre salé",
    tag: "Nouveau",
  },
];

export const ORDER_ITEMS: MenuItem[] = [
  ...MENU_ITEMS,
  ...MENU_ITEMS.filter((item) => supportsExtra(item.id)).map((item) => ({
    ...item, id: extraId(item.id), name: `${item.name} + steak & cheddar`,
    price: new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format((centsFromPrice(item.price) + EXTRA_CENTS) / 100),
  })),
];


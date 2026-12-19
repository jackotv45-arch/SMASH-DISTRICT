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

export const MENU_FILTERS: { id: "all" | MenuCategory; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "burgers", label: "Burgers" },
  { id: "extras", label: "À côté & douceurs" },
];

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

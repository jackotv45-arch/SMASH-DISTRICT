import { formatXaf, FREE_DELIVERY_XAF } from "./pricing";

export const SITE = {
  name: "SMASH DISTRIC",
  tagline: "Smash burgers livrés chauds",
  address: ["Boulevard de l’Indépendance", "Libreville, Gabon"],
  hours: [
    { days: "Lundi – jeudi", time: "11h30 – 23h00" },
    { days: "Vendredi – samedi", time: "11h30 – 01h00" },
    { days: "Dimanche", time: "12h00 – 23h00" },
  ],
} as const;

export const NAV_LINKS = [
  { href: "#carte", label: "Voir la carte" },
  { href: "#savoir-faire", label: "Savoir-faire" },
  { href: "#livraison", label: "Livraison" },
  { href: "#adresse", label: "Nous trouver" },
] as const;

export const navigationHref = (anchor: string) => anchor === "#carte" ? "/carte" : `/${anchor}`;

export const MARQUEE_WORDS = [
  "Smashé minute",
  "Cheddar fondant",
  "Pain brioché",
  "Jus qui coule",
  "Livré chaud",
] as const;

export const CRAFT_STEPS = [
  {
    title: "La boule",
    text: "Du bœuf haché chaque matin, roulé en boules de 80 g. Rien d'autre.",
  },
  {
    title: "Le smash",
    text: "Écrasée sur une plaque brûlante : une croûte caramélisée, un cœur qui reste juteux.",
  },
  {
    title: "Le cheddar",
    text: "Une tranche de cheddar sur la viande encore fumante, puis sous cloche pour un fondant parfait.",
  },
] as const;

export const STATS = [
  { value: 90, suffix: " s", label: "de cuisson sur la plaque" },
  { value: 100, suffix: " %", label: "bœuf haché du jour" },
  { value: 25, suffix: " min", label: "de la plaque à votre porte" },
] as const;

export const DELIVERY_STEPS = [
  { title: "Vous choisissez", text: "Votre commande et votre adresse, en quelques clics." },
  { title: "On smashe", text: "Votre burger part sur la plaque seulement quand vous commandez." },
  { title: "On sonne", text: "Sac isotherme, livreur maison, burger encore fumant à l'arrivée." },
] as const;

export const DELIVERY_FACTS = [
  "25 min en moyenne",
  "Rayon de 5 km",
  `Offerte dès ${formatXaf(FREE_DELIVERY_XAF)}`,
  "7 jours sur 7",
] as const;

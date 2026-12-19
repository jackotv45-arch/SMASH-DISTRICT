import { createFileRoute, notFound } from "@tanstack/react-router";
import { MENU_ITEMS } from "@/data/menu";
import { ProductDetails } from "@/components/site/ProductDetails";

export const Route = createFileRoute("/carte/$slug")({
  loader: ({ params }) => {
    const item = MENU_ITEMS.find((product) => product.id === params.slug);
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.name} — SMASH DISTRIC` : "La carte — SMASH DISTRIC" },
      { name: "description", content: loaderData?.description ?? "Découvrez la carte de SMASH DISTRIC." },
    ],
  }),
  component: ProductRoute,
  notFoundComponent: () => <main className="mx-auto max-w-xl px-5 py-24"><h1 className="font-display text-5xl uppercase">Plat introuvable</h1><a href="/#carte" className="mt-5 inline-block text-primary underline">Retour à la carte</a></main>,
});
function ProductRoute() {
  const item = Route.useLoaderData();
  return <ProductDetails key={item.id} item={item} />;
}

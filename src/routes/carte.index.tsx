import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CartBar } from "@/components/site/CartBar";
import { MenuSection } from "@/components/site/MenuSection";

export const Route = createFileRoute("/carte/")({
  head: () => ({
    meta: [
      { title: "La carte — SMASH DISTRIC" },
      { name: "description", content: "Découvrez tous les smash burgers, accompagnements et milkshakes de SMASH DISTRIC." },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  return <>
    <Header />
    <main><MenuSection fullPage /></main>
    <Footer />
    <CartBar />
  </>;
}

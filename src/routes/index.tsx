import { useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CraftSection } from "@/components/site/CraftSection";
import { DeliverySection } from "@/components/site/DeliverySection";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Loader } from "@/components/site/Loader";
import { Marquee } from "@/components/site/Marquee";
import { MenuSection } from "@/components/site/MenuSection";
import { VisitSection } from "@/components/site/VisitSection";
import { CartBar } from "@/components/site/CartBar";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

const TITLE = "SMASH DISTRIC — Smash burgers livrés chauds à Libreville";
const DESCRIPTION =
  "Smash burgers saisis à la commande, cheddar fondant et pain brioché. Livrés chez vous en 25 minutes, encore fumants.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const root = useRef<HTMLDivElement>(null);

  // Page-wide scroll choreography shared by every section.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 48,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
        // The cheese edges "melt" a little further as they cross the screen.
        gsap.utils.toArray<SVGElement>("[data-drip]").forEach((el) => {
          gsap.fromTo(
            el,
            { scaleY: 0.35 },
            {
              scaleY: 1.25,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: 0.5 },
            },
          );
        });
        gsap.from("[data-footer-word]", {
          yPercent: 45,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-footer-word]",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        });
      });
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      return () => {
        window.removeEventListener("load", refresh);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-x-clip">
      <Loader />
      <a
        href="#carte"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[110] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Aller à la carte
      </a>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <MenuSection />
        <CraftSection />
        <DeliverySection />
        <VisitSection />
      </main>
      <Footer />
      <CartBar />
    </div>
  );
}

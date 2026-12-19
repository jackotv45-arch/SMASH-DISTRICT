import { useRef } from "react";
import { Clock, MapPin } from "lucide-react";
import { INTERIOR_URL } from "@/data/media";
import { SITE } from "@/data/site";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Drip } from "./Drip";
import { SplitHeading } from "./SplitHeading";

export function VisitSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-visit-img]",
          { yPercent: -12 },
          {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-visit-frame]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          "[data-visit-frame]",
          { scale: 0.86, borderRadius: 48 },
          {
            scale: 1,
            borderRadius: 24,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-visit-frame]",
              start: "top bottom",
              end: "top 25%",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="adresse" ref={root} className="relative">
      <Drip className="text-ketchup" />
      <div className="mx-auto max-w-[1400px] px-5 pt-10 pb-20 md:px-10 md:pt-16 md:pb-28">
        <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-primary uppercase md:text-sm">
          Nous trouver
        </p>
        <SplitHeading className="font-display text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.95] uppercase">
          Ou venez voir <span className="text-primary">la plaque.</span>
        </SplitHeading>

        <div
          data-visit-frame
          className="mt-10 aspect-4/3 overflow-hidden rounded-3xl will-change-transform md:mt-14 md:aspect-21/9"
        >
          <img
            data-visit-img
            src={INTERIOR_URL}
            alt="Le comptoir du restaurant, cuisine ouverte et tabourets rouges"
            width={1536}
            height={1024}
            loading="lazy"
            className="h-[125%] w-full -translate-y-[10%] object-cover will-change-transform"
          />
        </div>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-2 md:gap-16">
          <div data-reveal className="grid grid-cols-[auto_minmax(0,1fr)] gap-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <MapPin className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-3xl uppercase">Adresse</h3>
              <address className="mt-3 text-lg text-cream/80 not-italic">
                {SITE.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <p className="mt-3 text-muted-foreground">Sur place et à emporter, sans réservation.</p>
            </div>
          </div>
          <div data-reveal className="grid grid-cols-[auto_minmax(0,1fr)] gap-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <Clock className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-3xl uppercase">Horaires</h3>
              <dl className="mt-3 text-lg">
                {SITE.hours.map((h) => (
                  <div
                    key={h.days}
                    className="flex items-baseline justify-between gap-4 border-b border-border py-2.5"
                  >
                    <dt className="text-cream/80">{h.days}</dt>
                    <dd className="font-semibold tabular-nums">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

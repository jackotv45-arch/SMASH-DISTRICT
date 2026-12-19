import { useRef } from "react";
import { MARQUEE_WORDS } from "@/data/site";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { DripMark } from "./Drip";

function Row({ dir }: { dir: "left" | "right" }) {
  return (
    <div data-marquee-row={dir} className="flex w-max items-center will-change-transform">
      {Array.from({ length: 4 }).flatMap((_, copy) =>
        MARQUEE_WORDS.map((w) => (
          <span key={`${copy}-${w}`} className="flex items-center">
            <span className="px-5 md:px-8">{w}</span>
            <DripMark className="size-7 md:size-10" />
          </span>
        )),
      )}
    </div>
  );
}

/** Two bands that slide in opposite directions, driven by the scroll itself (never on a timer). */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
        gsap.fromTo('[data-marquee-row="left"]', { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger: st });
        gsap.fromTo('[data-marquee-row="right"]', { xPercent: -30 }, { xPercent: 0, ease: "none", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="relative z-10 overflow-hidden py-6 md:py-10">
      <div className="-mx-6 -rotate-2 bg-primary py-3 font-display text-4xl text-primary-foreground uppercase md:py-4 md:text-6xl">
        <Row dir="left" />
      </div>
      <div className="-mx-6 -mt-2 rotate-1 bg-ketchup py-3 font-display text-4xl text-ketchup-foreground uppercase md:py-4 md:text-6xl">
        <Row dir="right" />
      </div>
    </div>
  );
}

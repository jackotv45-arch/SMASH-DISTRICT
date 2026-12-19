import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { GRILL_URL } from "@/data/media";
import { CRAFT_STEPS, STATS } from "@/data/site";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Drip } from "./Drip";
import { SplitHeading } from "./SplitHeading";

/** Counts up once when it scrolls into view (after Magic UI "Number Ticker"). Server HTML holds the final value. */
function Stat({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const num = useRef<HTMLSpanElement>(null);
  const inView = useInView(num, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = num.current;
    if (!inView || reduce || !node) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return (
    <div className="border-t-2 border-ink pt-4">
      <p className="font-display text-6xl leading-none md:text-7xl">
        <span ref={num} className="tabular-nums">
          {value}
        </span>
        <span className="text-ketchup">{suffix}</span>
      </p>
      <p className="mt-2 text-sm font-medium text-ink-soft md:text-base">{label}</p>
    </div>
  );
}

export function CraftSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // The photo is unveiled from the bottom, then keeps a slow counter-drift.
        gsap.fromTo(
          "[data-craft-frame]",
          { clipPath: "inset(100% 0% 0% 0% round 24px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            duration: 1.3,
            ease: "power4.inOut",
            scrollTrigger: { trigger: "[data-craft-frame]", start: "top 80%", once: true },
          },
        );
        gsap.fromTo(
          "[data-craft-img]",
          { yPercent: -10, scale: 1.2 },
          {
            yPercent: 10,
            scale: 1.2,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-craft-frame]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.from("[data-craft-step]", {
          x: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.15,
          scrollTrigger: { trigger: "[data-craft-steps]", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="savoir-faire" ref={root} className="relative bg-cream text-ink">
      <Drip className="text-background" />
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 pt-10 pb-20 md:px-10 md:pt-16 md:pb-32 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div data-craft-frame className="overflow-hidden rounded-3xl">
            <img
              data-craft-img
              src={GRILL_URL}
              alt="Une boule de bœuf écrasée à la presse sur une plaque brûlante"
              width={1000}
              height={1250}
              loading="lazy"
              className="aspect-4/5 w-full object-cover will-change-transform"
            />
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-ketchup uppercase md:text-sm">
            Savoir-faire
          </p>
          <SplitHeading className="font-display text-[clamp(2.8rem,7.5vw,6rem)] leading-[0.95] uppercase">
            Smashé à la minute. <span className="text-ketchup">Jamais avant.</span>
          </SplitHeading>
          <p data-reveal className="mt-6 max-w-xl text-lg text-ink-soft">
            Un smash burger ne supporte pas l'attente. Alors rien n'est cuit d'avance : la plaque
            ne s'allume vraiment que lorsque votre commande tombe.
          </p>

          <ol data-craft-steps className="mt-12 space-y-0">
            {CRAFT_STEPS.map((s, i) => (
              <li
                key={s.title}
                data-craft-step
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 border-t border-ink/15 py-7 md:gap-x-10"
              >
                <span className="font-display text-5xl leading-none text-ketchup md:text-6xl">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-3xl uppercase md:text-4xl">{s.title}</h3>
                  <p className="mt-2 max-w-md text-ink-soft">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {STATS.map((s) => (
              <Stat key={s.label} {...s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

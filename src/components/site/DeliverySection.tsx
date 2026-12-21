import { Bike, Flame, MousePointerClick } from "lucide-react";
import { DELIVERY_FACTS, DELIVERY_STEPS } from "@/data/site";
import { formatXaf } from "@/data/pricing";
import { useRestaurant } from "@/lib/restaurant";
import { Drip } from "./Drip";
import { Magnetic } from "./Magnetic";
import { MeltButton } from "./MeltButton";
import { SplitHeading } from "./SplitHeading";

const ICONS = [MousePointerClick, Flame, Bike];

export function DeliverySection() {
  const { data } = useRestaurant();
  return (
    <section id="livraison" className="relative bg-ketchup text-ketchup-foreground">
      <Drip className="text-cream" />
      <div className="mx-auto max-w-[1400px] px-5 pt-10 pb-20 md:px-10 md:pt-16 md:pb-32">
        <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-primary uppercase md:text-sm">
          Livraison
        </p>
        <SplitHeading className="max-w-5xl font-display text-[clamp(3rem,9.5vw,8.5rem)] leading-[0.93] uppercase">
          On sonne. <span className="text-primary">C'est encore fumant.</span>
        </SplitHeading>

        <ul data-reveal className="mt-10 flex flex-wrap gap-2 md:mt-12">
          {DELIVERY_FACTS.map((fact) => fact.startsWith("Offerte dès") ? `Offerte dès ${formatXaf(data.settings.freeDelivery)}` : fact).map((f) => (
            <li
              key={f}
              className="rounded-full border border-cream/35 px-4 py-2 text-sm font-semibold md:text-base"
            >
              {f}
            </li>
          ))}
        </ul>

        <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-6">
          {DELIVERY_STEPS.map((s, i) => {
            const Icon = ICONS[i] ?? Flame;
            return (
              <li
                key={s.title}
                data-reveal
                className="group relative overflow-hidden rounded-3xl bg-ink p-7 text-cream transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 md:p-9"
              >
                <span
                  aria-hidden
                  className="absolute -right-3 -bottom-10 font-display text-[11rem] leading-none text-cream/5 transition-colors duration-500 group-hover:text-primary/20"
                >
                  {i + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-8 font-display text-4xl uppercase">{s.title}</h3>
                <p className="relative mt-3 max-w-xs text-cream/75">{s.text}</p>
              </li>
            );
          })}
        </ol>

        <div
          data-reveal
          className="mt-12 flex flex-col gap-6 md:mt-16 md:flex-row md:items-center md:justify-between"
        >
          <p className="max-w-lg text-lg text-cream/90">
            Choisissez vos burgers, on s'occupe du reste. Livraison offerte dès {formatXaf(data.settings.freeDelivery)} de commande.
          </p>
          <Magnetic>
            <MeltButton href="#carte" variant="cheddar">
              Composer ma commande
            </MeltButton>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

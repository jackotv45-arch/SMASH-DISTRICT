import { SITE } from "@/data/site";

/** Opening curtain. CSS-only so it always lifts, and hidden entirely for reduced-motion visitors. */
export function Loader() {
  return (
    <div
      aria-hidden
      className="loader-curtain pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-ink"
    >
      <div className="relative font-display text-[12vw] leading-none uppercase md:text-[10vw]">
        <span className="text-stroke-cream opacity-40">{SITE.name}</span>
        <span className="loader-fill absolute inset-0 text-primary">{SITE.name}</span>
      </div>
    </div>
  );
}

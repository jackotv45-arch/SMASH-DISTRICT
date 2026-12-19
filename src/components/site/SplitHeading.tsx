import { useRef, type ReactNode } from "react";
import { gsap, DESKTOP_MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/** Section title whose letters rise in one by one when it scrolls into view (GSAP SplitText). */
export function SplitHeading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION_OK, () => {
        const split = SplitText.create(el, { type: "words" });
        gsap.from(split.words, {
          yPercent: 25,
          opacity: 0,
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.04,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <h2 ref={ref} className={className}>
      {children}
    </h2>
  );
}

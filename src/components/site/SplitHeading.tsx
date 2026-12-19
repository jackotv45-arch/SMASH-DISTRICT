import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/** Section title whose letters rise in one by one when it scrolls into view (GSAP SplitText). */
export function SplitHeading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(el, { type: "words,chars" });
        gsap.from(split.chars, {
          yPercent: 60,
          opacity: 0,
          rotate: 5,
          duration: 0.7,
          ease: "back.out(1.7)",
          stagger: 0.016,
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

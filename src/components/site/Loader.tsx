import { useEffect, useState } from "react";
import { SITE } from "@/data/site";

export function Loader() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("smash-intro-shown")) return;
      sessionStorage.setItem("smash-intro-shown", "1");
      setVisible(true);
    } catch { /* Skip the intro if session storage is unavailable. */ }
  }, []);
  if (!visible) return null;
  return <div aria-hidden className="loader-curtain pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-ink"
    onAnimationEnd={(event) => { if (event.target === event.currentTarget) setVisible(false); }}>
    <div className="relative font-display text-[12vw] leading-none uppercase md:text-[10vw]">
      <span className="text-stroke-cream opacity-40">{SITE.name}</span>
      <span className="loader-fill absolute inset-0 text-primary">{SITE.name}</span>
    </div>
  </div>;
}

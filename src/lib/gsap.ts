import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Plugins touch the DOM, so they are registered in the browser only.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP_MOTION_OK = "(prefers-reduced-motion: no-preference) and (min-width: 900px) and (pointer: fine)";

export { gsap, ScrollTrigger, SplitText, useGSAP };

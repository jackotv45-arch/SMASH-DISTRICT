import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function ActionFeedback({ confirmed, children }: { confirmed: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return <AnimatePresence mode="wait" initial={false}>
    <motion.span
      key={confirmed ? "confirmed" : "ready"}
      className="inline-flex items-center justify-center gap-2"
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 1 } : { opacity: 0, y: -4 }}
      transition={{ duration: reduce ? 0 : 0.12 }}
    >{children}</motion.span>
  </AnimatePresence>;
}

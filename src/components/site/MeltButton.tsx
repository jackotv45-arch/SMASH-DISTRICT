import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "cheddar" | "outline" | "ink";
type Size = "md" | "lg";

const SHELL: Record<Variant, string> = {
  cheddar: "bg-primary text-primary-foreground",
  outline: "border border-cream/40 text-cream",
  ink: "bg-ink text-cream",
};
const FILL: Record<Variant, string> = {
  cheddar: "bg-cream",
  outline: "bg-cream",
  ink: "bg-primary",
};
const LABEL_HOVER: Record<Variant, string> = {
  cheddar: "group-hover:text-ink group-focus-visible:text-ink",
  outline: "group-hover:text-ink group-focus-visible:text-ink",
  ink: "group-hover:text-ink group-focus-visible:text-ink",
};
const ICON: Record<Variant, string> = {
  cheddar: "bg-ink text-cream",
  outline: "bg-cream text-ink group-hover:bg-ink group-hover:text-cream",
  ink: "bg-primary text-ink group-hover:bg-ink group-hover:text-cream",
};

/** Pill CTA: a second colour "melts" up from the bottom on hover and the arrow swings forward. */
export function MeltButton({
  href,
  children,
  variant = "cheddar",
  size = "lg",
  className,
  onClick,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      to="/"
      hash={href.replace(/^\/?#/, "")}
      {...(onClick ? { onClick } : {})}
      className={cn(
        "group relative inline-flex items-center justify-between overflow-hidden rounded-full font-display uppercase tracking-wide transition-transform duration-200 active:scale-95",
        size === "lg" ? "gap-4 py-2 pr-2 pl-7 text-lg" : "gap-3 py-1.5 pr-1.5 pl-5 text-sm",
        SHELL[variant],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 translate-y-[101%] rounded-[inherit] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0",
          FILL[variant],
        )}
      />
      <span className={cn("relative transition-colors duration-300", LABEL_HOVER[variant])}>
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative grid shrink-0 place-items-center rounded-full transition-colors duration-300",
          size === "lg" ? "size-11" : "size-8",
          ICON[variant],
        )}
      >
        <ArrowUpRight
          className={cn(
            "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45",
            size === "lg" ? "size-5" : "size-4",
          )}
        />
      </span>
    </Link>
  );
}

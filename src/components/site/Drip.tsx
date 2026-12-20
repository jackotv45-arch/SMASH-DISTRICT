import { cn } from "@/lib/utils";

/** Melted-cheese edge between two sections. Purely decorative; stretched on scroll by the page hook. */
export function Drip({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      data-drip
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={cn("pointer-events-none block h-14 w-full origin-top md:h-24", className)}
    >
      <path
        fill="currentColor"
        d="M0 0H1440V38C1400 38 1392 70 1372 70S1348 38 1310 38C1250 38 1246 104 1212 104S1180 38 1120 38C1070 38 1064 62 1040 62S1012 38 960 38C890 38 884 116 846 116S812 38 740 38C690 38 684 78 660 78S632 38 580 38C520 38 512 96 480 96S446 38 390 38C340 38 336 58 314 58S290 38 240 38C180 38 174 110 140 110S108 38 60 38C30 38 20 38 0 38Z"
      />
    </svg>
  );
}

export function DripMark({ className }: { className?: string }) {
  return <img aria-hidden alt="" decoding="async" src="/media/smash-district-logo.webp" className={cn("object-contain", className)} />;
}

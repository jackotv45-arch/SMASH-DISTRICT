import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { HERO_POSTER_URL, HERO_VIDEO_URL } from "@/data/media";
import { gsap, MOTION_OK, DESKTOP_MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";
import { MeltButton } from "./MeltButton";

const LINES = [
  { text: "Fondant.", className: "" },
  { text: "Juteux.", className: "text-primary" },
  { text: "Livré chaud.", className: "" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  // Starts paused in the markup; motion begins only once we know the visitor accepts it.
  const [playing, setPlaying] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.matchMedia(DESKTOP_MOTION_OK).matches && !connection?.saveData) setPlaying(true);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let inView = true;
    const sync = () => {
      if (playing && inView && !document.hidden) void v.play().catch(() => {});
      else v.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      sync();
    }, { threshold: 0.05 });
    observer.observe(v);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); v.pause(); };
  }, [playing]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Intro: waits for the opening curtain to lift.
        gsap
          .timeline({ delay: 0.15, defaults: { ease: "power4.out" } })
          .from("[data-hero-line]", { yPercent: 100, duration: 0.65, stagger: 0.07 })
          .from(
            "[data-hero-fade]",
            { opacity: 0, y: 24, duration: 0.8, stagger: 0.1, ease: "power3.out" },
            "-=0.7",
          )
          .from(
            "[data-hero-badge]",
            { scale: 0, rotate: -90, duration: 0.9, ease: "back.out(1.6)" },
            "-=0.8",
          );

      });
      mm.add(DESKTOP_MOTION_OK, () => {
        gsap.to("[data-hero-media]", {
          yPercent: 16,
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-copy]", {
          yPercent: -18,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden pt-24 pb-10 md:pb-14"
    >
      <div data-hero-media className="absolute inset-0 -z-20">
        <img
          src={HERO_POSTER_URL}
          alt=""
          width={1792}
          height={1008}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[78%_center]"
        />
        <video
          ref={video}
          src={HERO_VIDEO_URL}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => setVideoReady(true)}
          className={cn(
            "absolute inset-0 size-full object-cover object-[78%_center] transition-opacity duration-700",
            videoReady ? "opacity-100" : "opacity-0",
          )}
        />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/55 to-background/20 md:bg-linear-to-r md:from-background md:via-background/60 md:to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-background to-transparent"
      />

      <div
        data-hero-badge
        className="absolute top-24 right-5 size-24 md:top-32 md:right-12 md:size-36"
        aria-hidden
      >
        <svg
          viewBox="0 0 200 200"
          className={cn("badge-spin size-full", !playing && "[animation-play-state:paused]")}
        >
          <defs>
            <path id="badge-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
          </defs>
          <circle cx="100" cy="100" r="98" className="fill-primary" />
          <text className="fill-ink font-display text-[21px] tracking-[0.2em] uppercase">
            <textPath href="#badge-circle">Livraison 7j/7 ✦ Smashé minute ✦</textPath>
          </text>
          <text
            x="100"
            y="116"
            textAnchor="middle"
            className="fill-ink font-display text-[52px]"
          >
            25'
          </text>
        </svg>
      </div>

      <div data-hero-copy className="mx-auto w-full max-w-[1400px] px-5 md:px-10">
        <p
          data-hero-fade
          className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.25em] text-cream/80 uppercase md:text-sm"
        >
          <span className="h-px w-10 bg-primary" />
          Smash burgers · Paris 11
        </p>
        <h1 className="font-display text-[clamp(3.6rem,13.5vw,11rem)] leading-[0.92] uppercase">
          {LINES.map((l) => (
            <span key={l.text} className="block overflow-hidden pt-[0.14em] -mt-[0.14em]">
              <span data-hero-line className={cn("block", l.className)}>
                {l.text}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
          <p data-hero-fade className="max-w-md text-base text-cream/85 md:text-lg">
            Des smash burgers saisis à la commande, cheddar qui coule, pain brioché toasté. Chez
            vous en 25 minutes, encore fumants.
          </p>
          <div data-hero-fade className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <MeltButton href="#livraison">Se faire livrer</MeltButton>
            </Magnetic>
            <MeltButton href="#carte" variant="outline">
              Voir la carte
            </MeltButton>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? "Mettre l'animation en pause" : "Relancer l'animation"}
        className="absolute top-24 left-5 grid size-10 place-items-center rounded-full border border-cream/30 bg-background/50 text-cream backdrop-blur-sm transition-colors hover:bg-cream hover:text-ink md:top-auto md:right-12 md:bottom-14 md:left-auto"
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>
    </section>
  );
}

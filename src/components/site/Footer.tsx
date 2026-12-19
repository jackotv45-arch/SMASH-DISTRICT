import { NAV_LINKS, SITE } from "@/data/site";
import { Link } from "@tanstack/react-router";
import { Magnetic } from "./Magnetic";
import { MeltButton } from "./MeltButton";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto max-w-[1400px] px-5 pt-16 md:px-10 md:pt-24">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl font-display text-4xl leading-none uppercase md:text-6xl">
            La faim n'attend pas. Nous non plus.
          </p>
          <Magnetic>
            <MeltButton href="/#livraison" variant="ink">
              Se faire livrer
            </MeltButton>
          </Magnetic>
        </div>

        <nav aria-label="Pied de page" className="mt-14 border-t border-ink/20 pt-6">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link to="/" hash={l.href.slice(1)} className="underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-6 text-sm text-ink/70">
          © {SITE.name}. {SITE.address.join(", ")}.
        </p>
      </div>
      <p
        aria-hidden
        data-footer-word
        className="mt-6 -mb-[0.16em] text-center font-display text-[16vw] leading-[0.85] whitespace-nowrap uppercase select-none"
      >
        {SITE.name}
      </p>
    </footer>
  );
}

import Link from "next/link";
import { MapPin, Navigation, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/layout/NavLinks";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";
import { vehicles } from "@/data/vehicles";
import { addressLines, mapsDirectionsUrl } from "@/lib/format";

/**
 * Barre d'infos (ordinateur uniquement) : ouverture en direct, adresse,
 * itinéraire, téléphone. Elle se replie dès qu'on fait défiler la page.
 */
function TopBar() {
  return (
    <div className="header-top hidden lg:grid">
      <div className="overflow-hidden">
        <div className="on-dark relative bg-nuit-950 text-white/75">
          <Container className="flex h-10 items-center justify-between gap-6 text-[0.8rem]">
            <div className="flex items-center gap-5">
              <OpenStatus tone="dark" size="sm" />
              <span className="flex items-center gap-2">
                <MapPin aria-hidden className="size-3.5 text-or" />
                {site.showroom.label} · {addressLines(site.showroom).join(", ")}
              </span>
            </div>
            <div className="flex items-center gap-5">
              <a
                href={mapsDirectionsUrl(site.showroom)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 transition-colors hover:text-or"
              >
                <Navigation aria-hidden className="size-3.5" />
                Itinéraire
                <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
              </a>
              <span aria-hidden className="h-4 w-px bg-white/15" />
              <a href={telHref} className="flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-or">
                <Phone aria-hidden className="size-3.5" />
                {site.primaryPhone.display}
              </a>
            </div>
          </Container>
          {/* Petit drapeau à damier au bout de la barre */}
          <div aria-hidden className="checker absolute inset-y-0 right-0 hidden w-10 opacity-90 2xl:block" style={{ ["--ck-size" as string]: "10px" }} />
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const available = vehicles.filter((v) => v.disponible).length;
  return (
    <header className="header-elevate sticky top-0 z-40 border-b border-ligne bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <TopBar />
      <Container className="header-main flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="group flex items-center gap-3 rounded-lg" aria-label="Europarts France, retour à l'accueil">
          <span className="header-logo block">
            <Logo size={54} preload className="transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-rotate-3 group-hover:scale-105" />
          </span>
          <span className="hidden leading-none sm:block">
            <span className="block font-xwide text-[1.15rem] uppercase text-encre">
              Euro<span className="text-europe">parts</span>
            </span>
            <span className="label-mono mt-1.5 flex items-center gap-1.5 text-[0.62rem] text-muted">
              <span aria-hidden className="checker size-2" style={{ ["--ck-size" as string]: "4px" }} />
              France · depuis {site.foundingYear}
            </span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <NavLinks badges={available ? { "/vehicules": available } : {}} />
        </nav>

        <div className="flex items-center gap-2">
          <a href={telHref} data-magnetic className={buttonClasses("primary", "md", "max-sm:hidden")}>
            <Phone aria-hidden className="size-4.5" strokeWidth={2.4} />
            Appeler
          </a>
          <MobileMenu />
        </div>
      </Container>
      {/* Progression de lecture */}
      <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 origin-left bg-europe" />
    </header>
  );
}

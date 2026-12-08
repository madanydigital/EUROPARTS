import Link from "next/link";
import { Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/layout/NavLinks";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";

export function Header() {
  return (
    <header className="header-elevate sticky top-0 z-40 border-b border-ligne bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <Container className="flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="group flex items-center gap-3 rounded-lg" aria-label="Europarts France, retour à l'accueil">
          <Logo size={54} preload className="transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-rotate-3 group-hover:scale-105" />
          <span className="hidden leading-none sm:block">
            <span className="block font-xwide text-[1.15rem] uppercase text-encre">Europarts</span>
            <span className="label-mono mt-1.5 block text-[0.62rem] text-muted">France · {site.city}</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
          <a href={telHref} className={buttonClasses("primary", "md", "max-sm:hidden")}>
            <Phone aria-hidden className="size-4.5" strokeWidth={2.4} />
            Appeler
          </a>
          <MobileMenu />
        </div>
      </Container>
      {/* Progression de lecture (navigateurs compatibles) */}
      <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-europe" />
    </header>
  );
}

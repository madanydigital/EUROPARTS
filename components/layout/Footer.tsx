import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/Logo";
import { HoursList } from "@/components/HoursList";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { SocialLinks } from "@/components/SocialLinks";
import { EmailLink, PhoneLink } from "@/components/contact-bits";
import { legalNav, mainNav } from "@/data/navigation";
import { site } from "@/data/site";
import { addressLines } from "@/lib/format";

function FooterTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-lg font-bold uppercase tracking-[0.12em] text-white">{children}</h2>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark bg-nuit text-white/85">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-block rounded-xl" aria-label="Europarts France, accueil">
            <Logo size={64} onDark />
          </Link>
          <p className="mt-5 max-w-sm text-pretty">
            Véhicules d&apos;occasion garantis, pièces détachées et atelier à {site.city} depuis {site.foundingYear}.
          </p>
          <div className="mt-6">
            <SocialLinks tone="dark" />
          </div>
        </div>

        <nav aria-label="Pages du site" className="lg:col-span-2">
          <FooterTitle>Navigation</FooterTitle>
          <ul className="mt-5 space-y-2.5">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-white hover:underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <FooterTitle>Coordonnées</FooterTitle>
          <ul className="mt-5 space-y-4">
            {[site.showroom, site.partsStore].map((a) => (
              <li key={a.label} className="flex gap-3">
                <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-white/60" />
                <address className="not-italic">
                  <span className="block font-semibold text-white">{a.label}</span>
                  {addressLines(a).map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
              </li>
            ))}
            <li className="flex gap-3">
              <Phone aria-hidden className="mt-1 size-5 shrink-0 text-white/60" />
              <PhoneLink className="text-white" />
            </li>
            <li className="flex gap-3">
              <Mail aria-hidden className="mt-1 size-5 shrink-0 text-white/60" />
              <EmailLink className="text-white" />
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <FooterTitle>Horaires</FooterTitle>
          <div className="mt-4">
            <OpenStatus tone="dark" />
          </div>
          <div className="mt-2">
            <HoursList tone="dark" />
          </div>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-sm text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Europarts France</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white hover:underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}

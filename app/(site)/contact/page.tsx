import { Suspense } from "react";
import { Clock, Mail, MapPin, Navigation, Phone, Store } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactFormFromUrl } from "@/components/contact/ContactFormFromUrl";
import { MapEmbed } from "@/components/MapEmbed";
import { HoursList } from "@/components/HoursList";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { CarteGriseDocs } from "@/components/CarteGriseDocs";
import { SocialLinks } from "@/components/SocialLinks";
import { EmailLink, PhoneLink, telHref } from "@/components/contact-bits";
import { site } from "@/data/site";
import { showMarkers } from "@/components/ui/Marker";
import { addressLines, mapsDirectionsUrl, vehicleLabel } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { lireStock } from "@/lib/stock";
import type { Address } from "@/lib/types";

export const metadata = pageMetadata({
  title: "Contact et accès",
  description:
    "Contactez Europarts France à Saint-Quentin-Fallavier : adresse du showroom et du magasin de pièces, téléphone, horaires, formulaire de demande et documents carte grise.",
  path: "/contact",
});

function InfoCard({ icon: Icon, title, children }: { icon: typeof MapPin; title: string; children: React.ReactNode }) {
  return (
    <div className="reveal flex gap-4 rounded-lg border border-ligne bg-white p-5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-europe-50 text-europe">
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-wide text-base uppercase text-encre">{title}</h3>
        <div className="mt-1.5">{children}</div>
      </div>
    </div>
  );
}

function AddressBlock({ address }: { address: Address }) {
  return (
    <>
      <address className="not-italic">
        {addressLines(address).map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </address>
      <a
        href={mapsDirectionsUrl(address)}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-europe hover:underline underline-offset-4"
      >
        <Navigation aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        Itinéraire
        <span className="sr-only"> vers {address.label} (nouvel onglet)</span>
      </a>
    </>
  );
}

export default async function ContactPage() {
  const vehicles = await lireStock();
  return (
    <>
      <PageHeader
        index="04"
        eyebrow="Contact"
        mascotte="telephone"
        title="Contact et accès"
        intro="Une question sur un véhicule, une pièce ou l'atelier ? Appelez-nous ou envoyez votre demande, nous vous répondons."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={telHref} size="lg" icon={Phone}>
            Nous appeler
          </ButtonLink>
          <ButtonLink href="#formulaire" size="lg" variant="outline-light" icon={Mail}>
            Écrire une demande
          </ButtonLink>
        </div>
      </PageHeader>

      {/* 1. Coordonnées + 2. Formulaire */}
      <section aria-labelledby="coordonnees-titre" className="bg-beton py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <h2 id="coordonnees-titre" className="font-wide text-3xl uppercase leading-none text-encre sm:text-4xl">
              Coordonnées
            </h2>
            <div className="mt-6 space-y-3">
              <InfoCard icon={MapPin} title={site.showroom.label}>
                <AddressBlock address={site.showroom} />
              </InfoCard>
              <InfoCard icon={Store} title={site.partsStore.label}>
                <AddressBlock address={site.partsStore} />
              </InfoCard>
              <InfoCard icon={Phone} title="Téléphones">
                <ul className="space-y-1.5">
                  {site.phones.map((p) => (
                    <li key={p.e164}>
                      <PhoneLink phone={p} className="text-nuit" />
                    </li>
                  ))}
                </ul>
              </InfoCard>
              {(site.email || showMarkers) && (
                <InfoCard icon={Mail} title="E-mail">
                  <EmailLink className="text-nuit" />
                </InfoCard>
              )}
              <InfoCard icon={Clock} title="Horaires">
                <OpenStatus />
                <div className="mt-1">
                  <HoursList />
                </div>
              </InfoCard>
            </div>
          </div>

          <div id="formulaire" className="lg:col-span-7">
            <div className="rounded-xl border border-ligne bg-white p-5 shadow-[0_30px_60px_-45px_rgb(15_47_95/0.5)] sm:p-8 lg:p-10">
              <h2 className="font-wide text-3xl uppercase leading-none text-encre sm:text-4xl">Votre demande</h2>
              <p className="mt-3 text-muted">
                Achat, essai, reprise, pièce, atelier ou carte grise : précisez votre besoin, nous vous recontactons.
              </p>
              <div className="mt-8">
                <Suspense fallback={<ContactForm />}>
                  <ContactFormFromUrl labels={Object.fromEntries(vehicles.map((v) => [v.id, vehicleLabel(v)]))} />
                </Suspense>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Carte */}
      <section aria-labelledby="carte-titre" className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading id="carte-titre" eyebrow="Plan d'accès" title="Nous trouver" />
            <ButtonLink href={mapsDirectionsUrl(site.showroom)} icon={Navigation} className="self-start md:self-auto">
              Itinéraire
            </ButtonLink>
          </div>
          <MapEmbed address={site.showroom} className="reveal mt-10 aspect-[4/3] w-full sm:aspect-[16/7]" />
        </Container>
      </section>

      {/* 4. Documents carte grise */}
      <section id="carte-grise" aria-labelledby="carte-grise-titre" className="bg-beton py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="carte-grise-titre"
              compact
              eyebrow="Carte grise"
              title="Documents utiles"
              description="Formulaires officiels pour vos démarches d'immatriculation. Les liens ouvrent les pages officielles de l'administration."
            />
          </div>
          <div className="lg:col-span-8">
            <CarteGriseDocs />
          </div>
        </Container>
      </section>

      {/* 5. Réseaux sociaux */}
      <section aria-labelledby="reseaux-titre" className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="reseaux-titre"
              compact
              eyebrow="Réseaux sociaux"
              title="Suivez-nous"
              description="Retrouvez Europarts France sur les réseaux sociaux et sur notre boutique Leboncoin."
            />
          </div>
          <div className="lg:col-span-8">
            <SocialLinks variant="cards" />
          </div>
        </Container>
      </section>
    </>
  );
}

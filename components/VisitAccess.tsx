import { Clock, MapPin, Navigation, Phone, Wrench } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { MapEmbed } from "@/components/MapEmbed";
import { HoursList } from "@/components/HoursList";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";
import { addressLines, mapsDirectionsUrl } from "@/lib/format";

/** Bloc « Visite / Accès » : adresse, horaires, carte au clic, itinéraire. */
export function VisitAccess() {
  return (
    <section aria-labelledby="acces-titre" className="bg-beton py-20 sm:py-28">
      <Container className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <SectionHeading id="acces-titre" eyebrow="Visite / Accès" title="Venez nous voir" />

          <div className="reveal mt-8 space-y-6">
            <div className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-white text-europe ring-1 ring-ligne">
                <MapPin aria-hidden className="size-5" />
              </span>
              <address className="not-italic">
                <span className="block font-display text-xl font-bold uppercase text-nuit">{site.showroom.label}</span>
                {addressLines(site.showroom).map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </div>
            <div className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-white text-europe ring-1 ring-ligne">
                <Wrench aria-hidden className="size-5" />
              </span>
              <address className="not-italic">
                <span className="block font-display text-xl font-bold uppercase text-nuit">{site.partsStore.label}</span>
                {addressLines(site.partsStore).map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </div>
            <div className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-white text-europe ring-1 ring-ligne">
                <Clock aria-hidden className="size-5" />
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold uppercase text-nuit">Horaires</span>
                  <OpenStatus />
                </div>
                <div className="mt-1">
                  <HoursList />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={mapsDirectionsUrl(site.showroom)} icon={Navigation}>
              Itinéraire
            </ButtonLink>
            <ButtonLink href={telHref} variant="outline" icon={Phone}>
              Nous appeler
            </ButtonLink>
          </div>
        </div>

        <div className="reveal lg:col-span-7">
          <MapEmbed address={site.showroom} className="aspect-[4/3] w-full lg:aspect-auto lg:h-[560px]" />
        </div>
      </Container>
    </section>
  );
}

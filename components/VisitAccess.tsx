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
import type { Address } from "@/lib/types";

function Stop({ icon: Icon, address, step }: { icon: typeof MapPin; address: Address; step: string }) {
  return (
    <li className="relative flex gap-4 pb-7 last:pb-0">
      <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-encre text-white">
        <Icon aria-hidden className="size-5" />
      </span>
      <address className="not-italic">
        <span className="label-mono block text-[0.65rem] text-muted">{step}</span>
        <span className="mt-1 block font-wide text-lg uppercase leading-tight text-encre">{address.label}</span>
        {addressLines(address).map((l) => (
          <span key={l} className="block text-anthracite">
            {l}
          </span>
        ))}
      </address>
    </li>
  );
}

/** Bloc « Visite / Accès » : adresses en itinéraire, horaires, carte au clic. */
export function VisitAccess({ index }: { index?: string }) {
  return (
    <section aria-labelledby="acces-titre" className="bg-beton py-20 sm:py-28">
      <Container className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <SectionHeading id="acces-titre" index={index} eyebrow="Visite / Accès" title="Venez nous voir" />

          {/* Les deux adresses reliées comme les étapes d'un itinéraire */}
          <ol className="reveal route-draw relative mt-10 before:absolute before:top-2 before:bottom-8 before:left-[21px] before:w-0.5 before:bg-[repeating-linear-gradient(to_bottom,var(--color-encre)_0_6px,transparent_6px_12px)]">
            <Stop icon={MapPin} address={site.showroom} step="Étape 01" />
            <Stop icon={Wrench} address={site.partsStore} step="Étape 02" />
          </ol>

          <div className="reveal mt-8 rounded-xl bg-white p-5 ring-1 ring-ligne">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-wide uppercase text-encre">
                <Clock aria-hidden className="size-4.5 text-europe" /> Horaires
              </span>
              <OpenStatus />
            </div>
            <div className="mt-1">
              <HoursList />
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
          <MapEmbed address={site.showroom} className="aspect-[4/3] w-full lg:aspect-auto lg:h-[620px]" />
        </div>
      </Container>
    </section>
  );
}

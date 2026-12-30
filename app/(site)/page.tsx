import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { LightsOut } from "@/components/home/LightsOut";
import { Ticker } from "@/components/home/Ticker";
import { Reassurance } from "@/components/home/Reassurance";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { ServicesGrid } from "@/components/ServicesGrid";
import { VehicleCard, VehicleSlot } from "@/components/vehicles/VehicleCard";
import { VehiclesEmpty } from "@/components/vehicles/VehiclesEmpty";
import { Reviews } from "@/components/Reviews";
import { VisitAccess } from "@/components/VisitAccess";
import { CtaFinal } from "@/components/CtaFinal";
import { HOME_SERVICES_COUNT } from "@/data/services";
import { lireAccueil, lireStock } from "@/lib/stock";

export default async function HomePage() {
  const [homeVehicles, vehicles] = await Promise.all([lireAccueil(), lireStock()]);
  return (
    <>
      {/* 0. Intro « feux de départ » (1re visite de la session) */}
      <LightsOut />

      {/* 1. Hero vidéo + grille de départ */}
      <Hero vehicles={homeVehicles} />
      <Ticker />

      {/* 2. Réassurance */}
      <Reassurance />

      {/* 3. Véhicules */}
      <section aria-labelledby="vehicules-titre" className="bg-beton py-20 sm:py-28">
        <Container>
          <SectionHeading
            id="vehicules-titre"
            index="01"
            eyebrow="Nos véhicules"
            title="Occasions garanties"
            description="Voitures et utilitaires toutes marques, vendus avec une garantie professionnelle."
          />

          {homeVehicles.length > 0 ? (
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {homeVehicles.map((v) => (
                <li key={v.id}>
                  <VehicleCard vehicle={v} index={vehicles.findIndex((x) => x.id === v.id)} />
                </li>
              ))}
            </ul>
          ) : (
            <>
              <ul
                aria-hidden
                className="-mx-4 mt-12 grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0"
              >
                {[1, 2, 3].map((i) => (
                  <li key={i} className="snap-start">
                    <VehicleSlot index={i} />
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <VehiclesEmpty compact />
              </div>
            </>
          )}

          <div className="mt-12 flex justify-center">
            <ButtonLink href="/vehicules" size="lg" trailingIcon={ArrowRight} className="w-full sm:w-auto">
              Voir tous nos véhicules
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* 4. Services */}
      <section aria-labelledby="services-titre" className="py-20 sm:py-28">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading id="services-titre" index="02" eyebrow="Nos services" title="Vente, pièces et atelier" />
            <ButtonLink href="/services" variant="outline" trailingIcon={ArrowRight} className="self-start md:self-auto">
              Tous nos services
            </ButtonLink>
          </div>
          <div className="mt-12">
            <ServicesGrid limit={HOME_SERVICES_COUNT} />
          </div>
        </Container>
      </section>

      {/* 5. Avis clients */}
      <Reviews index="03" />

      {/* 6. Visite / Accès */}
      <VisitAccess index="04" />

      {/* 7. Appel à l'action final */}
      <CtaFinal />
    </>
  );
}

import { Suspense } from "react";
import { Phone, Store } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { VehiclesEmpty } from "@/components/vehicles/VehiclesEmpty";
import { VehicleSlot } from "@/components/vehicles/VehicleCard";
import { VehiclesExplorer } from "@/components/vehicles/VehiclesExplorer";
import { VehiclesExplorerFromUrl } from "@/components/vehicles/VehiclesExplorerFromUrl";
import { telHref } from "@/components/contact-bits";
import { vehicles } from "@/data/vehicles";
import { site } from "@/data/site";
import { showMarkers } from "@/components/ui/Marker";
import type { VehicleSummary } from "@/lib/types";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Véhicules d'occasion garantis",
  description:
    "Voitures et utilitaires d'occasion toutes marques, vendus avec une garantie professionnelle, à Saint-Quentin-Fallavier. Prix, kilométrage, fiche technique et équipements.",
  path: "/vehicules",
});

export default function VehiclesPage() {
  const available = vehicles.filter((v) => v.disponible);
  const hasStock = available.length > 0;
  // Seulement ce qu'affichent les cartes : la page reste légère même avec un grand stock
  const cards = available.map(
    ({ id, marque, modele, version, annee, kilometrage, carburant, boite, puissance, prix, prixHT, categorie, photos, badgeGarantie, garantie, disponible, carrosserie, notes }): VehicleSummary => ({
      id, marque, modele, version, annee, kilometrage, carburant, boite, puissance, prix, prixHT, categorie,
      photos: photos.slice(0, 2),
      photoCount: photos.length,
      badgeGarantie, garantie, disponible, carrosserie,
      notes: showMarkers ? { prix: notes?.prix, puissance: notes?.puissance } : undefined,
    }),
  );

  return (
    <>
      <PageHeader
        index="01"
        eyebrow="Véhicules"
        title="Au parc en ce moment"
        intro="Particuliers et utilitaires toutes marques, vendus avec une garantie professionnelle. Prix et kilométrage affichés, fiche complète pour chaque véhicule."
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <p className="flex items-baseline gap-3">
            <span className="font-xwide text-5xl leading-none text-or">{String(available.length).padStart(2, "0")}</span>
            <span className="label-mono text-white/80">
              véhicule{available.length > 1 ? "s" : ""}
              <br />
              disponible{available.length > 1 ? "s" : ""}
            </span>
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={telHref} icon={Phone}>
              Nous appeler
            </ButtonLink>
            <ButtonLink href={site.social.leboncoin} variant="outline-light" icon={Store}>
              Boutique Leboncoin
            </ButtonLink>
          </div>
        </div>
      </PageHeader>

      <section aria-label="Stock de véhicules" className="bg-beton pt-6 pb-20 sm:pt-10 sm:pb-28">
        <Container>
          {hasStock ? (
            <>
              <Suspense fallback={<VehiclesExplorer vehicles={cards} />}>
                <VehiclesExplorerFromUrl vehicles={cards} />
              </Suspense>
              <div className="mt-16">
                <VehiclesEmpty compact />
              </div>
            </>
          ) : (
            <div className="relative">
              <ul aria-hidden className="grid gap-6 opacity-80 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <li key={i} className={i > 1 ? "hidden sm:block" : ""}>
                    <VehicleSlot index={i} />
                  </li>
                ))}
              </ul>
              <div className="relative z-10 mx-auto -mt-24 max-w-3xl sm:-mt-40">
                <VehiclesEmpty />
              </div>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

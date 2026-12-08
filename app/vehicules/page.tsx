import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { VehiclesEmpty } from "@/components/vehicles/VehiclesEmpty";
import { VehicleSlot } from "@/components/vehicles/VehicleCard";
import { VehiclesExplorer } from "@/components/vehicles/VehiclesExplorer";
import { VehiclesExplorerFromUrl } from "@/components/vehicles/VehiclesExplorerFromUrl";
import { vehicles } from "@/data/vehicles";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Véhicules d'occasion garantis",
  description:
    "Voitures et utilitaires d'occasion toutes marques, vendus avec une garantie professionnelle, à Saint-Quentin-Fallavier. Stock mis à jour en continu.",
  path: "/vehicules",
});

export default function VehiclesPage() {
  const hasStock = vehicles.length > 0;
  return (
    <>
      <PageHeader
        eyebrow="Véhicules"
        title="Nos véhicules d'occasion"
        intro="Particuliers et utilitaires toutes marques, vendus avec une garantie professionnelle."
      />
      <section aria-label="Stock de véhicules" className="bg-beton py-16 sm:py-24">
        <Container>
          {hasStock ? (
            <Suspense fallback={<VehiclesExplorer vehicles={vehicles} />}>
              <VehiclesExplorerFromUrl vehicles={vehicles} />
            </Suspense>
          ) : (
            <div className="relative">
              <ul aria-hidden className="grid gap-5 opacity-80 sm:grid-cols-2 lg:grid-cols-3">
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

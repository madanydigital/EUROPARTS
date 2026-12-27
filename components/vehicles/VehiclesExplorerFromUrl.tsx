"use client";

import { useSearchParams } from "next/navigation";
import type { VehicleSummary } from "@/lib/types";
import { VehiclesExplorer } from "@/components/vehicles/VehiclesExplorer";

/** Lit ?categorie=utilitaire|voiture dans l'URL pour présélectionner le filtre. */
export function VehiclesExplorerFromUrl({ vehicles }: { vehicles: VehicleSummary[] }) {
  const c = useSearchParams().get("categorie");
  const initial = c === "utilitaire" || c === "voiture" ? c : undefined;
  return <VehiclesExplorer key={initial ?? "tous"} vehicles={vehicles} initialCategorie={initial} />;
}

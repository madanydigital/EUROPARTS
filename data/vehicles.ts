import type { Vehicle } from "@/lib/types";

/**
 * STOCK DE VÉHICULES AFFICHÉ SUR LE SITE
 * ------------------------------------------------------------
 * Vide pour l'instant : la page /vehicules affiche un état vide
 * qui renvoie vers Leboncoin et le téléphone.
 *
 * Pour ajouter un véhicule : copiez le modèle de
 * `data/vehicles.example.ts`, collez-le dans le tableau ci-dessous
 * et remplacez chaque valeur (voir README.md).
 */
export const vehicles: Vehicle[] = [];

export function getVehicle(id: string): Vehicle | undefined {
  return vehicles.find((v) => v.id === id);
}

export function vehicleLabel(v: Vehicle): string {
  return `${v.marque} ${v.modele} ${v.version} (${v.annee})`;
}

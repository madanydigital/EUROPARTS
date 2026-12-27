import type { Vehicle } from "@/lib/types";

/**
 * ⚠ VÉHICULE FICTIF, JAMAIS AFFICHÉ SUR LE SITE.
 * ------------------------------------------------------------
 * Ce fichier sert uniquement de modèle et de test des composants.
 * Il n'est importé par aucune page. Toutes les valeurs ci-dessous
 * sont inventées : ne les publiez pas.
 */
export const exampleVehicles: Vehicle[] = [
  {
    id: "exemple-citadine-2020",
    marque: "Marque",
    modele: "Modèle",
    version: "Finition exemple",
    annee: 2020,
    kilometrage: 65000,
    carburant: "Essence",
    boite: "Manuelle",
    puissance: 100,
    prix: 12990,
    categorie: "voiture",
    photos: [],
    badgeGarantie: false,
    garantie: "12 mois",
    disponible: true,
  },
];

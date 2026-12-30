import { homeVehicles, vehicles } from "@/data/vehicles";
import type { Ligne } from "@/lib/fiche";
import { adressePhoto, supabaseCle, supabaseUrl } from "@/lib/supabase";
import type { Vehicle } from "@/lib/types";

/** Étiquette des pages qui affichent des véhicules : l'espace administrateur les fait refaire après chaque changement. */
export const TAG_STOCK = "vehicules";

/** Tout sauf « notes », que la base réserve à l'administrateur. */
type LignePublique = Omit<Ligne, "notes">;
const COLONNES: (keyof LignePublique)[] = [
  "id", "statut", "accueil_le", "categorie", "marque", "modele", "version", "finition", "reference", "carrosserie",
  "annee", "mise_en_circulation", "kilometrage", "carburant", "boite", "boite_detail", "puissance", "puissance_fiscale",
  "transmission", "portes", "places", "crit_air", "couleur", "interieur", "prix", "prix_ht", "badge_garantie", "garantie",
  "controle_technique", "lien_leboncoin", "video", "caracteristiques", "historique", "equipements", "services", "photos",
];

const versVehicule = (l: LignePublique): Vehicle => ({
  id: l.id,
  marque: l.marque,
  modele: l.modele,
  version: l.version ?? undefined,
  annee: l.annee,
  kilometrage: l.kilometrage,
  carburant: l.carburant,
  boite: l.boite,
  puissance: l.puissance ?? undefined,
  prix: l.prix,
  prixHT: l.prix_ht ?? undefined,
  categorie: l.categorie,
  photos: l.photos.map(adressePhoto),
  video: l.video ?? undefined,
  badgeGarantie: l.badge_garantie,
  garantie: l.garantie,
  disponible: l.statut === "en_ligne",
  lienLeboncoin: l.lien_leboncoin ?? undefined,
  finition: l.finition ?? undefined,
  reference: l.reference ?? undefined,
  carrosserie: l.carrosserie ?? undefined,
  miseEnCirculation: l.mise_en_circulation ?? undefined,
  boiteDetail: l.boite_detail ?? undefined,
  puissanceFiscale: l.puissance_fiscale ?? undefined,
  transmission: l.transmission ?? undefined,
  portes: l.portes ?? undefined,
  places: l.places ?? undefined,
  critAir: l.crit_air ?? undefined,
  couleur: l.couleur ?? undefined,
  interieur: l.interieur ?? undefined,
  caracteristiques: l.caracteristiques,
  historique: l.historique,
  controleTechnique: l.controle_technique ?? undefined,
  equipements: l.equipements,
  servicesAnnonce: l.services,
});

/** Lignes en ligne, les plus récentes d'abord ; null tant que supabase/installation.sql n'a pas été lancé. */
async function lireLignes(): Promise<LignePublique[] | null> {
  const r = await fetch(`${supabaseUrl}/rest/v1/vehicules?select=${COLONNES.join(",")}&statut=eq.en_ligne&order=cree_le.desc`, {
    headers: { apikey: supabaseCle },
    // Un changement fait directement dans Supabase apparaît en 5 minutes
    next: { tags: [TAG_STOCK], revalidate: 300 },
  });
  if (r.ok) return r.json();
  if (r.status === 404) return null;
  // Next garde alors la dernière version correcte de la page
  throw new Error(`Supabase a répondu ${r.status} à la lecture des véhicules`);
}

/** Véhicules en ligne, les plus récents d'abord. */
export async function lireStock(): Promise<Vehicle[]> {
  const lignes = await lireLignes();
  return lignes ? lignes.map(versVehicule) : vehicles.filter((v) => v.disponible);
}

/** Les 3 véhicules de l'accueil : les derniers choisis dans l'espace administrateur, complétés par les plus récents. */
export const pourAccueil = <T extends Pick<Ligne, "accueil_le">>(enLigne: T[]): T[] =>
  [...enLigne].sort((a, b) => Date.parse(b.accueil_le ?? "1970") - Date.parse(a.accueil_le ?? "1970")).slice(0, 3);

export async function lireAccueil(): Promise<Vehicle[]> {
  const lignes = await lireLignes();
  return lignes ? pourAccueil(lignes).map(versVehicule) : homeVehicles;
}

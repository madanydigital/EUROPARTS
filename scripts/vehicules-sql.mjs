/**
 * Transforme des fiches de data/vehicles.ts en SQL, à coller dans Supabase (SQL Editor).
 *
 *   node scripts/vehicules-sql.mjs                       toutes les fiches (import de supabase/installation.sql)
 *   node scripts/vehicules-sql.mjs <id> [<id> …]         seulement celles-ci
 *
 * Un champ inconnu arrête le script : aucune information ne peut se perdre en route.
 */
import { homeVehicles, vehicles } from "../data/vehicles.ts";

const texte = (x) => `'${x.replaceAll("'", "''")}'`;
const brut = (x) => String(x);
const liste = (l) => (l.length ? `array[${l.map(texte).join(", ")}]` : "'{}'");
const json = (x) => texte(JSON.stringify(x));

/** Champ de la fiche : [colonne, écriture en SQL] */
const COLONNES = {
  id: ["id", texte],
  categorie: ["categorie", texte],
  marque: ["marque", texte],
  modele: ["modele", texte],
  version: ["version", texte],
  finition: ["finition", texte],
  reference: ["reference", texte],
  carrosserie: ["carrosserie", texte],
  annee: ["annee", brut],
  miseEnCirculation: ["mise_en_circulation", texte],
  kilometrage: ["kilometrage", brut],
  carburant: ["carburant", texte],
  boite: ["boite", texte],
  boiteDetail: ["boite_detail", texte],
  puissance: ["puissance", brut],
  puissanceFiscale: ["puissance_fiscale", brut],
  transmission: ["transmission", texte],
  portes: ["portes", brut],
  places: ["places", brut],
  critAir: ["crit_air", brut],
  couleur: ["couleur", texte],
  interieur: ["interieur", texte],
  prix: ["prix", brut],
  prixHT: ["prix_ht", brut],
  badgeGarantie: ["badge_garantie", brut],
  garantie: ["garantie", texte],
  controleTechnique: ["controle_technique", texte],
  lienLeboncoin: ["lien_leboncoin", texte],
  video: ["video", texte],
  caracteristiques: ["caracteristiques", json],
  historique: ["historique", liste],
  equipements: ["equipements", json],
  servicesAnnonce: ["services", liste],
  notes: ["notes", json],
  photos: ["photos", liste],
};

const ids = process.argv.slice(2);
const inconnus = ids.filter((id) => !vehicles.some((v) => v.id === id));
if (inconnus.length) throw new Error(`Absent de data/vehicles.ts : ${inconnus.join(", ")}`);

/** L'ordre du site est celui de la date d'ajout, le plus récent en premier. */
const ilYa = (minutes) => `now() - interval '${minutes} minutes'`;

const instructions = vehicles
  .filter((v) => !ids.length || ids.includes(v.id))
  .map(({ disponible, ...v }, rang) => {
    const champs = Object.entries(v).filter(([, valeur]) => valeur !== undefined && valeur !== null);
    for (const [champ] of champs) if (!COLONNES[champ]) throw new Error(`${v.id} : champ « ${champ} » inconnu`);
    const valeurs = champs.map(([champ, valeur]) => [COLONNES[champ][0], COLONNES[champ][1](valeur)]);
    if (!disponible) valeurs.push(["statut", "'vendu'"]);
    const accueil = homeVehicles.findIndex((h) => h.id === v.id);
    if (accueil >= 0 && !ids.length) valeurs.push(["accueil_le", ilYa(accueil)]);
    valeurs.push(["cree_le", ilYa(rang)]);
    return `insert into public.vehicules (\n  ${valeurs.map(([c]) => c).join(", ")}\n) values (\n  ${valeurs.map(([, x]) => x).join(",\n  ")}\n);`;
  });

console.log(instructions.join("\n\n"));

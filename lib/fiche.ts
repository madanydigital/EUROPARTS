import { type Boite, boites, type Carburant, carburants, type Categorie, categories, type Vehicle, type VehicleNoteField } from "@/lib/types";

/** Une ligne de la table « vehicules » (supabase/installation.sql). */
export type Ligne = {
  id: string;
  statut: "en_ligne" | "vendu";
  accueil_le: string | null;
  categorie: Categorie;
  marque: string;
  modele: string;
  version: string | null;
  finition: string | null;
  reference: string | null;
  carrosserie: string | null;
  annee: number;
  mise_en_circulation: string | null;
  kilometrage: number;
  carburant: Carburant;
  boite: Boite;
  boite_detail: string | null;
  puissance: number | null;
  puissance_fiscale: number | null;
  transmission: string | null;
  portes: number | null;
  places: number | null;
  crit_air: number | null;
  couleur: string | null;
  interieur: string | null;
  prix: number;
  prix_ht: number | null;
  badge_garantie: boolean;
  garantie: string | null;
  controle_technique: string | null;
  lien_leboncoin: string | null;
  video: string | null;
  caracteristiques: { label: string; value: string }[];
  historique: string[];
  equipements: { groupe: string; items: string[] }[];
  services: string[];
  notes: NonNullable<Vehicle["notes"]>;
  photos: string[];
};

/** Ce qu'affiche la liste de l'espace administrateur : la fiche complète n'est pas envoyée au téléphone. */
export type LigneListe = Pick<
  Ligne,
  "id" | "statut" | "accueil_le" | "marque" | "modele" | "version" | "reference" | "annee" | "kilometrage" | "prix" | "photos"
>;

/** Le formulaire tel qu'il est rempli : du texte, converti au moment d'enregistrer. Mêmes noms que les colonnes. */
type EnTexte =
  | "marque" | "modele" | "version" | "finition" | "reference" | "carrosserie" | "annee" | "mise_en_circulation" | "kilometrage"
  | "carburant" | "boite" | "boite_detail" | "puissance" | "puissance_fiscale" | "transmission" | "portes" | "places" | "crit_air"
  | "couleur" | "interieur" | "prix" | "prix_ht" | "garantie" | "controle_technique" | "lien_leboncoin" | "video"
  // Un élément par ligne
  | "historique" | "services";
export type Saisie = Record<EnTexte, string> &
  Pick<Ligne, "categorie" | "badge_garantie" | "caracteristiques" | "notes" | "photos"> & {
    /** Dans chaque groupe, un équipement par ligne */
    equipements: { groupe: string; items: string }[];
  };
export type Erreurs = Partial<Record<keyof Saisie, string>>;

const GROUPES = ["Extérieur", "Intérieur et confort", "Sécurité et conduite", "Audio et télécommunications", "Espace de chargement"];

export const saisieDepuis = (l?: Ligne): Saisie => ({
  categorie: l?.categorie ?? "voiture",
  marque: l?.marque ?? "",
  modele: l?.modele ?? "",
  version: l?.version ?? "",
  finition: l?.finition ?? "",
  reference: l?.reference ?? "",
  carrosserie: l?.carrosserie ?? "",
  annee: l?.annee.toString() ?? "",
  mise_en_circulation: l?.mise_en_circulation ?? "",
  kilometrage: l?.kilometrage.toString() ?? "",
  carburant: l?.carburant ?? "",
  boite: l?.boite ?? "",
  boite_detail: l?.boite_detail ?? "",
  puissance: l?.puissance?.toString() ?? "",
  puissance_fiscale: l?.puissance_fiscale?.toString() ?? "",
  transmission: l?.transmission ?? "",
  portes: l?.portes?.toString() ?? "",
  places: l?.places?.toString() ?? "",
  crit_air: l?.crit_air?.toString() ?? "",
  couleur: l?.couleur ?? "",
  interieur: l?.interieur ?? "",
  prix: l?.prix.toString() ?? "",
  prix_ht: l?.prix_ht?.toString() ?? "",
  badge_garantie: l?.badge_garantie ?? false,
  garantie: l?.garantie ?? "",
  controle_technique: l?.controle_technique ?? "",
  lien_leboncoin: l?.lien_leboncoin ?? "",
  video: l?.video ?? "",
  caracteristiques: l?.caracteristiques ?? [],
  historique: l?.historique.join("\n") ?? "",
  // Les groupes de la fiche dans leur ordre, puis ceux qui restent à remplir
  equipements: [
    ...(l?.equipements ?? []).map((g) => ({ groupe: g.groupe, items: g.items.join("\n") })),
    ...GROUPES.filter((groupe) => !l?.equipements.some((g) => g.groupe === groupe)).map((groupe) => ({ groupe, items: "" })),
  ],
  services: l?.services.join("\n") ?? "",
  notes: l?.notes ?? {},
  photos: l?.photos ?? [],
});

const texte = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");
/** Un élément par ligne ; les puces d'un texte collé sont retirées. */
const lignes = (x: unknown) =>
  texte(x, 12000)
    .split("\n")
    .map((l) => l.replace(/^\s*[-•*]\s+/, "").trim())
    .filter(Boolean);
const tableau = <T>(x: T[]): T[] => (Array.isArray(x) ? x : []);

/** Lit « 15 990 € », « 15.990 », « 21 241,67 » ou « 85 000 km ». */
export function nombre(saisi: string): number | null {
  const n = saisi
    .replace(/[\s€]|km|ch|cv/gi, "")
    .replace(/[.,](?=\d{3}(?!\d))/g, "")
    .replace(",", ".");
  return /^\d{1,7}(\.\d{1,2})?$/.test(n) ? Math.round(Number(n)) : null;
}

export const photosMax = 20;
/** En octets, après compression. L'hébergeur refuse les envois de plus de 4,5 Mo. */
export const photoTailleMax = 2_000_000;

/** Contrôle et convertit le formulaire. Sert au navigateur (messages) et au serveur (enregistrement). */
export function convertir(s: Saisie): { erreurs: Erreurs; ligne: Omit<Ligne, "id" | "statut" | "accueil_le"> } {
  const erreurs: Erreurs = {};
  const exiger = <T>(champ: keyof Saisie, valeur: T | null | undefined | "", message: string): T => {
    if (valeur === null || valeur === undefined || valeur === "") erreurs[champ] = message;
    return valeur as T;
  };
  /** Nombre facultatif : vide accepté, mais pas illisible */
  const entier = (champ: EnTexte, min: number, max: number, message: string) => {
    const saisi = texte(s[champ], 20);
    const n = nombre(saisi);
    if (saisi && (n === null || n < min || n > max)) erreurs[champ] = message;
    return n;
  };
  const anneeMax = new Date().getFullYear() + 1;
  const annee = nombre(texte(s.annee, 20));
  const prix = exiger("prix", nombre(texte(s.prix, 20)), "Indiquez le prix en chiffres (ex. 15 990).");

  // « 6/2018 » ou « 15/06/2018 » donne 06/2018
  const [, mois, an] = texte(s.mise_en_circulation, 20).match(/^(?:\d{1,2}[/.\- ])?(0?[1-9]|1[0-2])[/.\- ](\d{4})$/) ?? [];
  if (texte(s.mise_en_circulation, 20) && !(Number(an) >= 1900 && Number(an) <= anneeMax)) erreurs.mise_en_circulation = "Écrivez le mois et l’année (ex. 06/2018).";

  // Un texte partagé depuis une application peut entourer le lien : on ne garde que l'adresse
  const [, hote, chemin] = texte(s.lien_leboncoin, 500).match(/((?:[a-z0-9-]+\.)*leboncoin\.fr)(\/\S+)/i) ?? [];
  if (texte(s.lien_leboncoin, 500) && !hote) erreurs.lien_leboncoin = "Collez le lien de l’annonce (https://www.leboncoin.fr/…).";
  const [, video] = texte(s.video, 500).match(/(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/) ?? [];
  if (texte(s.video, 500) && !video) erreurs.video = "Collez le lien d’une vidéo YouTube.";

  const ligne = {
    categorie: exiger("categorie", categories.find((c) => c === s.categorie), "Choisissez voiture ou utilitaire."),
    marque: exiger("marque", texte(s.marque, 40), "Indiquez la marque."),
    modele: exiger("modele", texte(s.modele, 60), "Indiquez le modèle."),
    version: texte(s.version, 120) || null,
    finition: texte(s.finition, 60) || null,
    reference: texte(s.reference, 40) || null,
    carrosserie: texte(s.carrosserie, 60) || null,
    annee: exiger("annee", annee !== null && annee >= 1900 && annee <= anneeMax ? annee : null, "Indiquez l’année sur 4 chiffres (ex. 2018)."),
    mise_en_circulation: mois ? `${mois.padStart(2, "0")}/${an}` : null,
    kilometrage: exiger("kilometrage", nombre(texte(s.kilometrage, 20)), "Indiquez le kilométrage en chiffres (ex. 85 000)."),
    carburant: exiger("carburant", carburants.find((c) => c === s.carburant), "Choisissez le carburant."),
    boite: exiger("boite", boites.find((b) => b === s.boite), "Choisissez la boîte de vitesses."),
    boite_detail: texte(s.boite_detail, 60) || null,
    puissance: entier("puissance", 1, 9999, "Indiquez la puissance en chevaux (ex. 130)."),
    puissance_fiscale: entier("puissance_fiscale", 1, 999, "Indiquez un nombre (ex. 7)."),
    transmission: texte(s.transmission, 60) || null,
    portes: entier("portes", 1, 9, "Indiquez un nombre (ex. 5)."),
    places: entier("places", 1, 99, "Indiquez un nombre (ex. 5)."),
    crit_air: entier("crit_air", 0, 5, "Indiquez un nombre de 0 à 5."),
    couleur: texte(s.couleur, 60) || null,
    interieur: texte(s.interieur, 160) || null,
    prix,
    prix_ht: entier("prix_ht", 0, prix ?? 9999999, "Le prix hors taxes doit être plus petit que le prix TTC."),
    badge_garantie: s.badge_garantie === true,
    garantie: texte(s.garantie, 40) || null,
    controle_technique: texte(s.controle_technique, 160) || null,
    lien_leboncoin: hote ? `https://${hote.toLowerCase()}${chemin}` : null,
    video: video ? `https://www.youtube.com/watch?v=${video}` : null,
    caracteristiques: tableau(s.caracteristiques)
      .map((c) => ({ label: texte(c?.label, 60), value: texte(c?.value, 200) }))
      .filter((c) => c.label && c.value),
    historique: lignes(s.historique),
    equipements: tableau(s.equipements)
      .map((g) => ({ groupe: texte(g?.groupe, 60), items: lignes(g?.items) }))
      .filter((g) => g.groupe && g.items.length),
    services: lignes(s.services),
    notes: Object.fromEntries(
      Object.entries(s.notes ?? {})
        .filter(([champ, n]) => champ in nomsDesNotes && n)
        .map(([champ, n]) => [champ, { kind: n.kind === "missing" ? "missing" : "verify", text: texte(n.text, 500) }]),
    ) as Ligne["notes"],
    photos: tableau(s.photos)
      .filter((p) => typeof p === "string" && /^(\/vehicules\/[\w-]+\/)?[\w-]+\.\w+$/.test(p))
      .slice(0, photosMax),
  };
  return { erreurs, ligne };
}

/** Points à vérifier relevés dans les annonces : le nom du champ, tel qu'affiché dans le formulaire. */
export const nomsDesNotes: Record<VehicleNoteField, string> = {
  identite: "Véhicule",
  prix: "Prix",
  kilometrage: "Kilométrage",
  modele: "Modèle",
  categorie: "Type",
  puissance: "Puissance",
  boite: "Boîte de vitesses",
  miseEnCirculation: "Mise en circulation",
  portes: "Portes",
  historique: "Historique",
  controleTechnique: "Contrôle technique",
  garantie: "Garantie",
  equipements: "Équipements",
  lien: "Annonce Leboncoin",
  photos: "Photos",
  video: "Vidéo",
};

/** « Peugeot », « 208 II », 2022 donne peugeot-208-ii-2022 : l'adresse de la fiche. */
export const identifiant = (...mots: (string | number)[]) =>
  mots
    .join(" ")
    .replace(/\+/g, " plus ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

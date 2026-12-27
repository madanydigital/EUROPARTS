import type { LucideIcon } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Coordonnées                                                         */
/* ------------------------------------------------------------------ */

export type Phone = {
  /** Numéro tel qu'affiché : "04 74 94 18 42" */
  display: string;
  /** Format international pour les liens tel: et les données structurées */
  e164: string;
  /** false tant que le numéro n'a pas été confirmé par l'entreprise */
  verified: boolean;
};

export type Address = {
  label: string;
  street: string;
  complement?: string;
  postalCode: string;
  city: string;
  country: "FR";
};

export type DayKey =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type TimeSlot = { open: string; close: string };

export type OpeningDay = {
  day: DayKey;
  label: string;
  /** Tableau vide = fermé */
  slots: TimeSlot[];
};

export type Photo = {
  /** Chemin dans /public (ex. "/garage/atelier.jpg"), ou null tant que la photo manque */
  src: string | null;
  alt: string;
};

/* ------------------------------------------------------------------ */
/* Véhicules                                                           */
/* ------------------------------------------------------------------ */

export type Carburant = "Essence" | "Diesel" | "Hybride" | "Hybride rechargeable" | "Électrique" | "GPL";
export type Boite = "Manuelle" | "Automatique";
export type Categorie = "voiture" | "utilitaire";

export type Vehicle = {
  /** Identifiant unique, utilisé dans l'URL : /vehicules/[id] (minuscules, tirets) */
  id: string;
  marque: string;
  modele: string;
  version: string;
  annee: number;
  /** En km */
  kilometrage: number;
  carburant: Carburant;
  boite: Boite;
  /** Puissance en chevaux (ch) */
  puissance: number;
  /** Prix affiché en euros (TTC si connu : voir `notes.prix`) */
  prix: number;
  /** Prix hors taxe, utile pour les utilitaires vendus aux professionnels */
  prixHT?: number;
  categorie: Categorie;
  /** Chemins dans /public, la première photo sert de vignette */
  photos: string[];
  /** URL d'une vidéo (.mp4 dans /public ou lien YouTube) */
  video?: string;
  /** true = badge rouge « Garantie » affiché sur ce véhicule. Absent ou false = pas de badge (défaut) */
  badgeGarantie?: boolean;
  /** Durée de garantie, ex. "12 mois", ajoutée au texte du badge. null = durée inconnue */
  garantie: string | null;
  disponible: boolean;
  lienLeboncoin?: string;

  /* --- Fiche technique détaillée (facultatif) --------------------- */
  finition?: string;
  /** Référence interne du garage */
  reference?: string;
  /** Type de carrosserie, ex. "Break", "Berline" */
  carrosserie?: string;
  /** Première mise en circulation, ex. "06/2018" */
  miseEnCirculation?: string;
  /** Détail de la boîte sans répéter « Manuelle » / « Automatique », ex. "DSG, 6 rapports" ou "6 rapports" */
  boiteDetail?: string;
  /** En CV fiscaux */
  puissanceFiscale?: number;
  transmission?: string;
  portes?: number;
  places?: number;
  critAir?: number;
  couleur?: string;
  interieur?: string;
  /** Autres informations clés de l'annonce, ex. { label: "Toit", value: "Ouvrant panoramique" } */
  caracteristiques?: { label: string; value: string }[];
  /** Lignes « état et historique » telles qu'écrites dans l'annonce */
  historique?: string[];
  /** Ex. "Non valide (indiqué par l'annonce)". Absent = non renseigné (voir `notes.controleTechnique`) */
  controleTechnique?: string;
  /** Équipements, par groupe (Extérieur, Intérieur et confort, Sécurité et conduite…) */
  equipements?: { groupe: string; items: string[] }[];
  /** Services du garage mentionnés dans l'annonce */
  servicesAnnonce?: string[];
  /** Points incertains, affichés sous forme de marqueurs jaunes à côté du champ concerné */
  notes?: Partial<Record<VehicleNoteField, VehicleNote>>;
};

export type VehicleNoteField =
  | "prix"
  | "puissance"
  | "garantie"
  | "controleTechnique"
  | "photos"
  | "video"
  // Regroupés sous la galerie de la fiche
  | "identite"
  | "modele"
  | "categorie"
  | "kilometrage"
  | "boite"
  | "miseEnCirculation"
  | "portes"
  | "historique"
  | "equipements"
  | "lien";

/** Ce dont une carte a besoin : la fiche complète n'est pas envoyée au navigateur sur /vehicules */
export type VehicleSummary = Pick<
  Vehicle,
  | "id" | "marque" | "modele" | "version" | "annee" | "kilometrage" | "carburant" | "boite" | "puissance"
  | "prix" | "prixHT" | "categorie" | "photos" | "badgeGarantie" | "garantie" | "disponible" | "carrosserie"
> & { photoCount?: number; notes?: Pick<NonNullable<Vehicle["notes"]>, "prix" | "puissance"> };

/** "verify" = [À VÉRIFIER : …], "missing" = [À COMPLÉTER : …] */
export type VehicleNote = { kind: "verify" | "missing"; text: string };

/* ------------------------------------------------------------------ */
/* Contenus                                                            */
/* ------------------------------------------------------------------ */

export type Service = {
  title: string;
  icon: LucideIcon;
  /** Lien de la carte (page ou formulaire pré-rempli) */
  href: string;
};

export type Review = {
  author: string;
  date: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
};

export type OfficialDocument = {
  title: string;
  reference?: string;
  url: string;
  source: string;
  /** false = lien non vérifié, un marqueur s'affiche */
  verified: boolean;
};

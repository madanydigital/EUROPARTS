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
  /** Prix TTC en euros */
  prix: number;
  /** Prix hors taxe, utile pour les utilitaires vendus aux professionnels */
  prixHT?: number;
  categorie: Categorie;
  /** Chemins dans /public, la première photo sert de vignette */
  photos: string[];
  /** URL d'une vidéo (.mp4 dans /public ou lien YouTube) */
  video?: string;
  /** Texte du badge, ex. "12 mois" */
  garantie: string;
  disponible: boolean;
  lienLeboncoin?: string;
};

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

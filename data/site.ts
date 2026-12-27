/**
 * ============================================================================
 *  DONNÉES DE L'ENTREPRISE : LE SEUL ENDROIT À CORRIGER
 * ============================================================================
 *  Règle : on n'invente rien.
 *  - Une valeur `null` affiche automatiquement un marqueur [MANQUANT : …].
 *  - `verified: false` affiche automatiquement un marqueur [À VÉRIFIER].
 *  Voir A-COMPLETER.md pour la liste complète.
 * ============================================================================
 */
import type { Address, OpeningDay, Phone, Photo } from "@/lib/types";

/* --- Téléphones ---------------------------------------------------------
 * Trois numéros trouvés en ligne, à faire confirmer.
 * Le numéro principal (boutons « Appeler ») est celui de `primaryPhoneIndex`.
 * Quand un numéro est confirmé, passez `verified` à true.
 */
const phones: Phone[] = [
  { display: "04 74 94 18 42", e164: "+33474941842", verified: false },
  { display: "04 74 94 38 03", e164: "+33474943803", verified: false },
  { display: "06 74 00 50 33", e164: "+33674005033", verified: false },
];
const primaryPhoneIndex = 0;

/* --- Adresses ------------------------------------------------------------ */
const showroom: Address = {
  label: "Showroom véhicules",
  street: "343 rue du Morellon",
  postalCode: "38070",
  city: "Saint-Quentin-Fallavier",
  country: "FR",
};

const partsStore: Address = {
  label: "Magasin de pièces",
  street: "Parc de Chesnes, 73 RD 1006",
  complement: "rue d'Anjou",
  postalCode: "38070",
  city: "Saint-Quentin-Fallavier",
  country: "FR",
};

/* --- Horaires (heure de Paris) ------------------------------------------- */
const hours: OpeningDay[] = [
  { day: "Monday", label: "Lundi", slots: [{ open: "08:30", close: "12:00" }, { open: "14:00", close: "18:00" }] },
  { day: "Tuesday", label: "Mardi", slots: [{ open: "08:30", close: "12:00" }, { open: "14:00", close: "18:00" }] },
  { day: "Wednesday", label: "Mercredi", slots: [{ open: "08:30", close: "12:00" }, { open: "14:00", close: "18:00" }] },
  { day: "Thursday", label: "Jeudi", slots: [{ open: "08:30", close: "12:00" }, { open: "14:00", close: "18:00" }] },
  { day: "Friday", label: "Vendredi", slots: [{ open: "08:30", close: "12:00" }, { open: "14:00", close: "18:00" }] },
  { day: "Saturday", label: "Samedi", slots: [{ open: "08:30", close: "13:00" }] },
  { day: "Sunday", label: "Dimanche", slots: [] },
];

/* --- Médias ---------------------------------------------------------------
 * Déposez les fichiers dans /public puis indiquez leur chemin ici.
 */
const media = {
  /** Vidéo d'ambiance du hero : MP4 (H.264), muette, 10 à 20 s, idéalement < 4 Mo. Ex. "/video/hero.mp4" */
  heroVideo: null as string | null,
  /** Image du hero : fond de la page d'accueil tant qu'il n'y a pas de vidéo, puis image de repli de la vidéo */
  heroPoster: "/garage/facade-parc-floutee.webp" as string | null,
  /** Galerie de la page « Le garage » (5 photos max). src: null = emplacement masqué tant que la photo manque */
  garagePhotos: [
    { src: "/garage/facade-parc-floutee.webp", alt: "Le bâtiment Europarts France et son enseigne, devant le parc de véhicules" },
    { src: "/garage/accueil-showroom-floutee.webp", alt: "L'espace d'accueil, avec un véhicule exposé à l'intérieur" },
    { src: "/garage/parc-automobile-floutee.webp", alt: "Le parc de véhicules d'occasion" },
    { src: null, alt: "Atelier de mécanique" },
    { src: null, alt: "L'équipe Europarts France" },
  ] as Photo[],
};

export const site = {
  name: "Europarts France",
  legalName: "EUROPARTS FRANCE",
  foundingYear: 2004,
  city: "Saint-Quentin-Fallavier",

  phones,
  primaryPhone: phones[primaryPhoneIndex],

  /** Adresse e-mail de contact. null = [MANQUANT] */
  email: null as string | null,

  showroom,
  partsStore,
  hours,

  social: {
    instagram: "https://www.instagram.com/europarts_france",
    youtube: "https://www.youtube.com/@EUROPARTSFRANCE",
    leboncoin: "https://www.leboncoin.fr/boutique/4012595/europarts_france.htm",
    /** null = [MANQUANT] */
    facebook: null as string | null,
  },

  googleReviewsUrl: "https://maps.google.com/?cid=11482949928645077562",

  media,

  legal: {
    companyName: "EUROPARTS FRANCE",
    form: "SARL",
    capital: "15 000 €",
    siren: "453 484 081",
    rcs: "RCS Vienne",
    vat: "FR95453484081",
    headOffice: partsStore,
    director: "Salem Houhou",
    orias: "24002425",
    oriasActivity: "Mandataire d'intermédiaire en assurance et en opérations de banque",
    host: {
      name: "Vercel Inc.",
      address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
      website: "https://vercel.com",
      /** À confirmer au lancement (hébergeur réellement utilisé) */
      verified: false,
    },
    /** E-mail pour l'exercice des droits RGPD. null = [MANQUANT] */
    privacyEmail: null as string | null,
  },
} as const;

export type Site = typeof site;

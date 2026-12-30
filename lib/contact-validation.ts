import { isRequestType, type RequestType } from "@/data/contact";

/** Validation partagée entre le formulaire (client) et la route /api/contact (serveur). */

export type ContactInput = {
  nom: string;
  telephone: string;
  email: string;
  type: RequestType | "";
  message: string;
  immatriculation: string;
  kilometrage: string;
  marque: string;
  modele: string;
  piece: string;
  vehicule: string;
  consentement: boolean;
};

export type ContactField = keyof ContactInput;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const emptyContact: ContactInput = {
  nom: "",
  telephone: "",
  email: "",
  type: "",
  message: "",
  immatriculation: "",
  kilometrage: "",
  marque: "",
  modele: "",
  piece: "",
  vehicule: "",
  consentement: false,
};

const LIMITS: Partial<Record<ContactField, number>> = {
  nom: 100,
  telephone: 30,
  email: 200,
  message: 3000,
  immatriculation: 15,
  kilometrage: 10,
  marque: 60,
  modele: 60,
  piece: 200,
  vehicule: 200,
};

/** Temps minimal pour remplir le formulaire, en millisecondes : plus vite, c'est un robot. */
export const DUREE_MIN = 3000;

// Sans accents ni ponctuation étrangère : Resend refuserait l'envoi entier à cause de l'adresse de réponse
const EMAIL_RE = /^[\w.!#$%&'*+/=?^`{|}~-]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
// Numéros français (0X XX XX XX XX, +33…) ou étrangers : 8 à 15 chiffres.
const PHONE_RE = /^\+?[\d\s.\-()]{8,20}$/;
// AB-123-CD, AB123CD, ou ancien format 1234 AB 38.
const PLATE_RE = /^([A-Z]{2}[\s-]?\d{3}[\s-]?[A-Z]{2}|\d{1,4}[\s-]?[A-Z]{1,3}[\s-]?\d{2,3})$/i;

/** Nettoie une entrée inconnue (JSON reçu par l'API) en ContactInput. */
export function normalizeContact(raw: unknown): ContactInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (k: ContactField) => {
    let v = typeof r[k] === "string" ? (r[k] as string).trim() : "";
    // Seul le message garde ses retours à la ligne
    if (k !== "message") v = v.replace(/\s+/g, " ");
    const max = LIMITS[k];
    return max ? v.slice(0, max) : v;
  };
  return {
    nom: str("nom"),
    telephone: str("telephone"),
    email: str("email"),
    type: isRequestType(r.type) ? r.type : "",
    message: str("message"),
    immatriculation: str("immatriculation").toUpperCase(),
    kilometrage: str("kilometrage"),
    marque: str("marque"),
    modele: str("modele"),
    piece: str("piece"),
    vehicule: str("vehicule"),
    consentement: r.consentement === true,
  };
}

export function validateContact(d: ContactInput): ContactErrors {
  const e: ContactErrors = {};

  if (d.nom.trim().length < 2) e.nom = "Indiquez votre nom.";

  const digits = d.telephone.replace(/\D/g, "");
  if (!d.telephone.trim()) e.telephone = "Indiquez un numéro pour que nous puissions vous rappeler.";
  else if (!PHONE_RE.test(d.telephone.trim()) || digits.length < 8 || digits.length > 15)
    e.telephone = "Ce numéro ne semble pas valide (ex. 06 12 34 56 78).";

  if (d.email.trim() && !EMAIL_RE.test(d.email.trim())) e.email = "Cette adresse e-mail ne semble pas valide.";

  if (!d.type) e.type = "Choisissez le type de demande.";

  if (d.type === "reprise") {
    if (!d.immatriculation.trim()) e.immatriculation = "Indiquez l'immatriculation du véhicule.";
    else if (!PLATE_RE.test(d.immatriculation.trim())) e.immatriculation = "Format attendu : AB-123-CD.";
    if (!d.kilometrage.trim()) e.kilometrage = "Indiquez le kilométrage.";
    else if (!/^\d{1,7}$/.test(d.kilometrage.replace(/[\s.]/g, ""))) e.kilometrage = "Indiquez un nombre (ex. 85000).";
  }

  if (d.type === "piece") {
    if (d.immatriculation.trim() && !PLATE_RE.test(d.immatriculation.trim()))
      e.immatriculation = "Format attendu : AB-123-CD.";
    if (!d.marque.trim()) e.marque = "Indiquez la marque.";
    if (!d.modele.trim()) e.modele = "Indiquez le modèle.";
    if (!d.piece.trim()) e.piece = "Indiquez la pièce recherchée.";
  }

  if (d.message.trim().length < 10) e.message = "Décrivez votre demande en quelques mots (10 caractères minimum).";

  if (!d.consentement) e.consentement = "Votre accord est nécessaire pour que nous puissions vous répondre.";

  return e;
}

/** Ordre d'affichage des champs, pour placer le focus sur la première erreur. */
export const fieldOrder: ContactField[] = [
  "nom",
  "telephone",
  "email",
  "type",
  "immatriculation",
  "kilometrage",
  "marque",
  "modele",
  "piece",
  "message",
  "consentement",
];
